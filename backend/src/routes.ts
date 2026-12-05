import { Router } from "express";
import {
  register,
  login,
  logout,
  me as authMe,
  changePassword,
} from "./controllers/authController.js";
import * as course from "./controllers/courseController.js";
import * as user from "./controllers/userController.js";
import * as progress from "./controllers/progressController.js";
import * as simple from "./controllers/simpleController.js";
import { dashboard } from "./controllers/dashboardController.js";
import { authMiddleware, requireRole } from "./middlewares/authMiddleware.js";
import { rateLimit } from "./middlewares/rateLimit.js";

export const router = Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
const publicWriteLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
const publicReadLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });

router.post("/auth/register", authLimiter, register);
router.post("/auth/login", authLimiter, login);
router.post("/auth/logout", authMiddleware, logout);
router.get("/auth/me", authMiddleware, authMe);
router.put("/auth/password", authMiddleware, authLimiter, changePassword);

router.get("/users/me", authMiddleware, user.me);
router.put("/users/me", authMiddleware, user.updateMe);
router.get("/usuarios", authMiddleware, requireRole("admin"), user.listUsers);
router.put("/usuarios/:id", authMiddleware, requireRole("admin"), user.adminUpdateUser);

router.get("/cursos", authMiddleware, course.listCourses);
router.get("/cursos/:id", authMiddleware, course.getCourse);
router.post("/cursos", authMiddleware, requireRole("admin"), course.createCourse);
router.put("/cursos/:id", authMiddleware, requireRole("admin"), course.updateCourse);
router.delete("/cursos/:id", authMiddleware, requireRole("admin"), course.deleteCourse);

router.get("/cursos/:cursoId/modulos", authMiddleware, course.listModules);
router.post("/cursos/:cursoId/modulos", authMiddleware, requireRole("admin"), course.createModule);
router.put("/modulos/:id", authMiddleware, requireRole("admin"), course.updateModule);
router.delete("/modulos/:id", authMiddleware, requireRole("admin"), course.deleteModule);

router.get("/modulos/:moduloId/aulas", authMiddleware, course.listLessons);
router.post("/modulos/:moduloId/aulas", authMiddleware, requireRole("admin"), course.createLesson);
router.get("/aulas/:id", authMiddleware, course.getLesson);
router.put("/aulas/:id", authMiddleware, requireRole("admin"), course.updateLesson);
router.delete("/aulas/:id", authMiddleware, requireRole("admin"), course.deleteLesson);
router.post("/aulas/:id/video", authMiddleware, requireRole("admin"), course.setVideo);

router.get("/progresso", authMiddleware, progress.listProgress);
router.get("/cursos/:cursoId/progresso", authMiddleware, progress.courseProgress);
router.put("/aulas/:aulaId/progresso", authMiddleware, progress.upsertProgress);
router.post("/aulas/:aulaId/concluir", authMiddleware, progress.complete);

// Validação pública pelo código do certificado (não pelo ID sequencial).
router.get("/certificados/validar/:codigo", publicReadLimiter, simple.validateCertificate);
router.get("/certificados", authMiddleware, simple.certificates);
router.get("/certificados/:id", authMiddleware, simple.certificate);

router.get("/atividades", authMiddleware, simple.listActivities);
router.get("/atividades/:id", authMiddleware, (req, res) => simple.get("atividade", req, res));
router.post("/atividades", authMiddleware, requireRole("admin"), (req, res) =>
  simple.create("atividade", req, res),
);
router.put("/atividades/:id", authMiddleware, requireRole("admin"), (req, res) =>
  simple.update("atividade", req, res),
);
router.delete("/atividades/:id", authMiddleware, requireRole("admin"), (req, res) =>
  simple.remove("atividade", req, res),
);
router.post("/atividades/:id/entrega", authMiddleware, simple.submitActivity);

router.get("/eventos", authMiddleware, (req, res) => simple.list("evento", req, res));
router.get("/eventos/:id", authMiddleware, (req, res) => simple.get("evento", req, res));
router.post("/eventos", authMiddleware, requireRole("admin"), (req, res) =>
  simple.create("evento", req, res),
);
router.put("/eventos/:id", authMiddleware, requireRole("admin"), (req, res) =>
  simple.update("evento", req, res),
);
router.delete("/eventos/:id", authMiddleware, requireRole("admin"), (req, res) =>
  simple.remove("evento", req, res),
);

router.get("/notificacoes", authMiddleware, simple.notifications);
router.put("/notificacoes/marcar-todas-lidas", authMiddleware, simple.markAllRead);
router.put("/notificacoes/:id/lida", authMiddleware, simple.markRead);
router.delete("/notificacoes/:id", authMiddleware, simple.deleteNotification);

router.get("/faq", (req, res) => simple.list("faq", req, res));
router.post("/faq", authMiddleware, requireRole("admin"), (req, res) =>
  simple.create("faq", req, res),
);
router.put("/faq/:id", authMiddleware, requireRole("admin"), (req, res) =>
  simple.update("faq", req, res),
);
router.delete("/faq/:id", authMiddleware, requireRole("admin"), (req, res) =>
  simple.remove("faq", req, res),
);

router.post("/contatos", publicWriteLimiter, simple.createContact);
router.get("/dashboard", authMiddleware, dashboard);
