import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import storageRouter from "./storage";
import profileRouter from "./profile";
import paymentRequestsRouter from "./paymentRequests";
import adminRouter from "./admin";
import projectsRouter from "./projects";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(storageRouter);
router.use(profileRouter);
router.use(paymentRequestsRouter);
router.use(adminRouter);
router.use(projectsRouter);
router.use(notificationsRouter);

export default router;
