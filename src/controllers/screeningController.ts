import { Request, Response } from "express";
import mongoose from "mongoose";
import { CustomRequest } from "../interfaces/auth";
import IndividualModel from "../models/IndividualModel";
import ResponseUtil from "../utils/Response/responseUtils";
import ScreeningReportModel from "../models/ScreeningModel";

// 1. CREATE INDIVIDUAL
export const createIndividual = async (req: CustomRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { name, age, grade } = req.body;

    if (!name || age === undefined || !grade) {
      return res.status(400).json({
        success: false,
        message: "Name, age and grade are required",
      });
    }

    const individual = await IndividualModel.create({
      userId,
      name,
      age,
      grade,
    });

    return res.status(201).json({
      success: true,
      message: "Individual created successfully",
      data: individual,
    });
  } catch (err) {
    return ResponseUtil.handleError(res, err);
  }
};

// 2. LIST INDIVIDUALS WITH SEARCH AND PAGINATION
export const getIndividuals = async (req: CustomRequest, res: Response) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);

    const { search = "", page = 1, limit = 10 } = req.query;

    const pageNumber = Math.max(Number(page) || 1, 1);
    const limitNumber = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const searchFilter: any = { userId };

    if (search) {
      searchFilter.name = {
        $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    const result = await IndividualModel.aggregate([
      {
        $match: searchFilter,
      },
      {
        $lookup: {
          from: "screeningreports",
          let: { individualId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$individualId", "$$individualId"] },
                    { $eq: ["$userId", userId] },
                  ],
                },
              },
            },
            {
              $sort: { screenedAt: -1 },
            },
            {
              $project: {
                screenedAt: 1,
              },
            },
          ],
          as: "reports",
        },
      },
      {
        $addFields: {
          totalScreenings: { $size: "$reports" },
          lastScreenedAt: {
            $ifNull: [{ $arrayElemAt: ["$reports.screenedAt", 0] }, null],
          },
        },
      },
      {
        $sort: {
          lastScreenedAt: -1,
          createdAt: -1,
        },
      },
      {
        $facet: {
          data: [
            { $skip: (pageNumber - 1) * limitNumber },
            { $limit: limitNumber },
            {
              $project: {
                name: 1,
                age: 1,
                grade: 1,
                totalScreenings: 1,
                lastScreenedAt: 1,
                createdAt: 1,
              },
            },
          ],
          totalRecords: [{ $count: "count" }],
        },
      },
    ]);

    const individuals = result[0]?.data || [];
    const total = result[0]?.totalRecords[0]?.count || 0;

    return res.status(200).json({
      success: true,
      message: "Individuals fetched successfully",
      data: individuals,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
    });
  } catch (err) {
    return ResponseUtil.handleError(res, err);
  }
};

// 3. GET INDIVIDUAL DETAILS WITH SCREENING HISTORY
export const getIndividualDetails = async (
  req: CustomRequest,
  res: Response,
) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid individual ID",
      });
    }

    const individual = await IndividualModel.findOne({
      _id: id,
      userId,
    });

    if (!individual) {
      return res.status(404).json({
        success: false,
        message: "Individual not found",
      });
    }

    const reports = await ScreeningReportModel.find({
      individualId: individual._id,
      userId,
    })
      .select(
        "name age grade screenedAt phonemes positions correctCount notYetCount description",
      )
      .sort({ screenedAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Individual details fetched successfully",
      data: {
        individual: {
          _id: individual._id,
          name: individual.name,
          age: individual.age,
          grade: individual.grade,
          createdAt: individual.createdAt,
        },
        totalScreenings: reports.length,
        lastScreenedAt: reports[0]?.screenedAt || null,
        reports,
      },
    });
  } catch (err) {
    return ResponseUtil.handleError(res, err);
  }
};

// 4. CREATE SCREENING (NEW OR EXISTING INDIVIDUAL)
export const createScreening = async (req: CustomRequest, res: Response) => {
  try {
    const userId = req.userId;

    const {
      individualId,
      name,
      age,
      grade,
      phonemes,
      positions,
      correctCount,
      notYetCount,
      description,
      sounds,
      screenedAt,
    } = req.body;

    let individual;

    // EXISTING INDIVIDUAL
    if (individualId) {
      if (!mongoose.Types.ObjectId.isValid(individualId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid individual ID",
        });
      }

      individual = await IndividualModel.findOne({
        _id: individualId,
        userId,
      });

      if (!individual) {
        return res.status(404).json({
          success: false,
          message: "Individual not found",
        });
      }
    } else {
      // NEW INDIVIDUAL
      if (!name || age === undefined || !grade) {
        return res.status(400).json({
          success: false,
          message: "Name, age and grade are required",
        });
      }

      individual = await IndividualModel.create({
        userId,
        name,
        age,
        grade,
      });
    }

    // CREATE SCREENING REPORT
    const report = await ScreeningReportModel.create({
      userId,
      individualId: individual._id,
      name: individual.name,
      age: individual.age,
      grade: individual.grade,
      screenedAt: screenedAt || new Date(),
      phonemes,
      positions,
      correctCount,
      notYetCount,
      description,
      sounds,
    });

    return res.status(201).json({
      success: true,
      message: "Screening completed successfully",
      data: {
        individual,
        report,
      },
    });
  } catch (err) {
    return ResponseUtil.handleError(res, err);
  }
};

// 5. GET COMPLETE SCREENING REPORT DETAILS
export const getScreeningReport = async (req: CustomRequest, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid screening report ID",
      });
    }

    const report = await ScreeningReportModel.findOne({
      _id: id,
      userId,
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Screening report not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Screening report fetched successfully",
      data: report,
    });
  } catch (err) {
    return ResponseUtil.handleError(res, err);
  }
};
