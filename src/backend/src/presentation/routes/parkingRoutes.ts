import { GetTimelineUseCase } from "@/application/useCases/getTimelineUseCase";
import {
  parkingSpaceRepository,
  reservationRepository,
} from "@/infrastructure/repositories/parkingRepository";
import { ParkingController } from "@/presentation/controllers/parkingController";
import { authMiddleware } from "@/presentation/middlewares/authMiddleware";
import { Router } from "express";

const router = Router();

const getTimelineUseCase = new GetTimelineUseCase(
  parkingSpaceRepository,
  reservationRepository,
);
const parkingController = new ParkingController(getTimelineUseCase);

router.get(
  "/timeline",
  authMiddleware,
  parkingController.getTimeline.bind(parkingController),
);

export default router;
