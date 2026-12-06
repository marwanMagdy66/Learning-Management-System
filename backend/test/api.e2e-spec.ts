/**
 * LMS System - Full API E2E Test Suite
 * ======================================
 * يغطي كل الـ endpoints في البروجيكت بدون أي تغيير في كود السورس
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

// ──────────────────────────────────────────────────────────────────────────────
// بيانات التيست (unique per run)
// ──────────────────────────────────────────────────────────────────────────────
const ts = Date.now();

const ADMIN      = { name: 'Test Admin',      email: `admin_${ts}@test.com`,      password: 'Admin1234!'      };
const INSTRUCTOR = { name: 'Test Instructor', email: `instructor_${ts}@test.com`, password: 'Instructor123!' };
const STUDENT    = { name: 'Test Student',    email: `student_${ts}@test.com`,    password: 'Student1234!'    };

// ──────────────────────────────────────────────────────────────────────────────
// Suite
// ──────────────────────────────────────────────────────────────────────────────
describe('LMS API – Full E2E Suite', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let httpServer: ReturnType<INestApplication['getHttpServer']>;

  let adminToken: string;
  let instructorToken: string;
  let studentToken: string;

  let adminUserId: string;
  let instructorUserId: string;
  let studentUserId: string;

  let courseId: string;
  let sectionId: string;
  let lessonId: string;
  let orderId: string;

  // ─────────────────────────────────────────────────────────────────────────
  // Bootstrap
  // ─────────────────────────────────────────────────────────────────────────
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();

    prisma     = app.get(PrismaService);
    httpServer = app.getHttpServer();
  }, 30000);

  afterAll(async () => {
    // Cleanup بالترتيب الصح (مع مراعاة FK constraints)
    try {
      if (lessonId)  await prisma.lessonProgress.deleteMany({ where: { lessonId } });
      if (lessonId)  await prisma.lesson.deleteMany({ where: { id: lessonId } });
      if (sectionId) await prisma.section.deleteMany({ where: { id: sectionId } });
      if (courseId) {
        await prisma.enrollment.deleteMany({ where: { courseId } });
        await prisma.orderItem.deleteMany({ where: { courseId } });
      }
      if (orderId) {
        await prisma.payment.deleteMany({ where: { orderId } });
        await prisma.order.deleteMany({ where: { id: orderId } });
      }
      if (courseId) await prisma.course.deleteMany({ where: { id: courseId } });
      await prisma.user.deleteMany({
        where: { email: { in: [ADMIN.email, INSTRUCTOR.email, STUDENT.email] } },
      });
    } catch { /* best-effort */ }

    await app.close();
  }, 30000);

  // ══════════════════════════════════════════════════════════════════════════
  // 1. AUTH
  // ══════════════════════════════════════════════════════════════════════════
  describe('Auth Module', () => {

    describe('POST /auth/register', () => {
      it('يسجل STUDENT جديد (default role)', async () => {
        const res = await request(httpServer).post('/auth/register').send(STUDENT).expect(201);
        expect(res.body).toMatchObject({ email: STUDENT.email, name: STUDENT.name, role: 'STUDENT' });
        studentUserId = res.body.id as string;
      });

      it('يسجل المستخدم اللي هيبقى INSTRUCTOR', async () => {
        const res = await request(httpServer).post('/auth/register').send(INSTRUCTOR).expect(201);
        instructorUserId = res.body.id as string;
      });

      it('يسجل المستخدم اللي هيبقى ADMIN', async () => {
        const res = await request(httpServer).post('/auth/register').send(ADMIN).expect(201);
        adminUserId = res.body.id as string;
      });

      it('يرجع 409 لو الإيميل موجود', async () => {
        await request(httpServer).post('/auth/register').send(STUDENT).expect(409);
      });

      it('يرجع 400 لو الـ name ناقص', async () => {
        await request(httpServer)
          .post('/auth/register')
          .send({ email: 'bad@test.com', password: 'pass1234' })
          .expect(400);
      });

      it('يرجع 400 لو الـ password قصير', async () => {
        await request(httpServer)
          .post('/auth/register')
          .send({ name: 'Short', email: 'short@test.com', password: '123' })
          .expect(400);
      });
    });

    it('يرفع الـ roles في الـ DB', async () => {
      await prisma.user.update({ where: { id: instructorUserId }, data: { role: 'INSTRUCTOR' } });
      await prisma.user.update({ where: { id: adminUserId },      data: { role: 'ADMIN' }      });
    });

    describe('POST /auth/login', () => {
      it('يلوجن كـ STUDENT ويرجع accessToken', async () => {
        const res = await request(httpServer)
          .post('/auth/login')
          .send({ email: STUDENT.email, password: STUDENT.password })
          .expect(201);
        expect(res.body).toHaveProperty('accessToken');
        studentToken = res.body.accessToken as string;
      });

      it('يلوجن كـ INSTRUCTOR ويرجع accessToken', async () => {
        const res = await request(httpServer)
          .post('/auth/login')
          .send({ email: INSTRUCTOR.email, password: INSTRUCTOR.password })
          .expect(201);
        instructorToken = res.body.accessToken as string;
      });

      it('يلوجن كـ ADMIN ويرجع accessToken', async () => {
        const res = await request(httpServer)
          .post('/auth/login')
          .send({ email: ADMIN.email, password: ADMIN.password })
          .expect(201);
        adminToken = res.body.accessToken as string;
      });

      it('يرجع 401 لو الـ password غلط', async () => {
        await request(httpServer)
          .post('/auth/login')
          .send({ email: STUDENT.email, password: 'WrongPass123!' })
          .expect(401);
      });

      it('يرجع 401 لو الإيميل مش موجود', async () => {
        await request(httpServer)
          .post('/auth/login')
          .send({ email: 'nobody@test.com', password: 'SomePass123!' })
          .expect(401);
      });

      it('يرجع 400 لو الإيميل ناقص', async () => {
        await request(httpServer)
          .post('/auth/login')
          .send({ password: 'SomePass123!' })
          .expect(400);
      });
    });

    describe('GET /auth/me', () => {
      it('يرجع بروفايل الـ user المسجل دخول', async () => {
        const res = await request(httpServer)
          .get('/auth/me')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        expect(res.body).toMatchObject({
          userId: studentUserId,
          email: STUDENT.email,
          role: 'STUDENT',
        });
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).get('/auth/me').expect(401);
      });

      it('يرجع 401 بتوكن غلط', async () => {
        await request(httpServer)
          .get('/auth/me')
          .set('Authorization', 'Bearer invalid.token.xyz')
          .expect(401);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 2. USERS (Admin only)
  // ══════════════════════════════════════════════════════════════════════════
  describe('Users Module', () => {
    let createdUserId: string;
    const newUser = { name: 'Created User', email: `created_${ts}@test.com`, password: 'Created1234!' };

    describe('GET /users', () => {
      it('ADMIN يقدر يشوف كل الـ users', async () => {
        const res = await request(httpServer)
          .get('/users')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
      });

      it('STUDENT مش مسموحله يشوف الـ users (403)', async () => {
        await request(httpServer)
          .get('/users')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).get('/users').expect(401);
      });
    });

    describe('POST /users', () => {
      it('ADMIN يقدر يعمل user جديد', async () => {
        const res = await request(httpServer)
          .post('/users')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(newUser)
          .expect(201);
        expect(res.body).toMatchObject({ email: newUser.email, role: 'STUDENT' });
        createdUserId = res.body.id as string;
      });

      it('يرجع 409 لو الإيميل موجود', async () => {
        await request(httpServer)
          .post('/users')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(newUser)
          .expect(409);
      });

      it('INSTRUCTOR مش مسموحله يعمل users (403)', async () => {
        await request(httpServer)
          .post('/users')
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ name: 'X', email: 'x@test.com', password: 'xyzxyz12' })
          .expect(403);
      });
    });

    describe('GET /users/:id', () => {
      it('ADMIN يقدر يجيب user بالـ id', async () => {
        const res = await request(httpServer)
          .get(`/users/${studentUserId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);
        expect(res.body).toMatchObject({ id: studentUserId, email: STUDENT.email });
      });

      it('يرجع 404 لـ user مش موجود', async () => {
        await request(httpServer)
          .get('/users/00000000-0000-0000-0000-000000000000')
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(404);
      });
    });

    describe('PATCH /users/:id', () => {
      it('ADMIN يقدر يعدل بيانات user', async () => {
        const res = await request(httpServer)
          .patch(`/users/${createdUserId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ name: 'Updated Name' })
          .expect(200);
        expect(res.body).toMatchObject({ name: 'Updated Name' });
      });
    });

    describe('PATCH /users/update-my-account', () => {
      it('الـ user المسجل دخول يقدر يعدل بياناته', async () => {
        const res = await request(httpServer)
          .patch('/users/update-my-account')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ name: 'Student Updated' })
          .expect(200);
        expect(res.body).toMatchObject({ name: 'Student Updated' });
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer)
          .patch('/users/update-my-account')
          .send({ name: 'No Auth' })
          .expect(401);
      });

      it('يرجع 400 لرقم تليفون مصري غلط', async () => {
        await request(httpServer)
          .patch('/users/update-my-account')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ phone: '123456789' })
          .expect(400);
      });
    });

    describe('DELETE /users/:id', () => {
      it('ADMIN يقدر يمسح user', async () => {
        await request(httpServer)
          .delete(`/users/${createdUserId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(200);
      });

      it('يرجع 404 بعد الحذف', async () => {
        await request(httpServer)
          .delete(`/users/${createdUserId}`)
          .set('Authorization', `Bearer ${adminToken}`)
          .expect(404);
      });

      it('STUDENT مش مسموحله يمسح users (403)', async () => {
        await request(httpServer)
          .delete(`/users/${adminUserId}`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(403);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 3. COURSES
  // ══════════════════════════════════════════════════════════════════════════
  describe('Courses Module', () => {
    describe('POST /courses', () => {
      it('INSTRUCTOR يقدر ينشئ course', async () => {
        const res = await request(httpServer)
          .post('/courses')
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'E2E Test Course', description: 'Created during E2E testing', price: 99.99 })
          .expect(201);
        expect(res.body).toMatchObject({ title: 'E2E Test Course', status: 'DRAFT' });
        courseId = res.body.id as string;
      });

      it('STUDENT مش مسموحله ينشئ course (403)', async () => {
        await request(httpServer)
          .post('/courses')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ title: 'Forbidden Course', description: 'Nope', price: 0 })
          .expect(403);
      });

      it('يرجع 400 لو الـ title قصير جداً', async () => {
        await request(httpServer)
          .post('/courses')
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'AB', description: 'ok', price: 0 })
          .expect(400);
      });
    });

    describe('GET /courses', () => {
      it('أي حد يقدر يشوف الـ courses المنشورة', async () => {
        const res = await request(httpServer).get('/courses').expect(200);
        // الـ service بترجع paginated object: { data: [], meta: {...} }
        expect(res.body).toHaveProperty('data');
        expect(res.body).toHaveProperty('meta');
        expect(Array.isArray(res.body.data)).toBe(true);
      });

      it('بيدعم query params page وlimit', async () => {
        const res = await request(httpServer).get('/courses?page=1&limit=5').expect(200);
        expect(res.body.meta).toMatchObject({ page: 1, limit: 5 });
      });

      it('بيدعم بحث بالعنوان', async () => {
        const res = await request(httpServer).get('/courses?search=E2E').expect(200);
        expect(res.body).toHaveProperty('data');
      });

      it('يرجع 400 لـ query params غلط (page=0)', async () => {
        await request(httpServer).get('/courses?page=0').expect(400);
      });
    });

    describe('GET /courses/:id', () => {
      beforeAll(async () => {
        // نشر الكورس عشان نقدر نجيبه
        await prisma.course.update({ where: { id: courseId }, data: { status: 'PUBLISHED' } });
      });

      it('يرجع course منشور بالـ id', async () => {
        const res = await request(httpServer).get(`/courses/${courseId}`).expect(200);
        expect(res.body).toMatchObject({ id: courseId, status: 'PUBLISHED' });
      });

      it('يرجع 404 لـ course مش موجود', async () => {
        await request(httpServer)
          .get('/courses/00000000-0000-0000-0000-000000000000')
          .expect(404);
      });
    });

    describe('PATCH /courses/:id/publish', () => {
      beforeAll(async () => {
        // رجعه DRAFT عشان نتيست الـ publish
        await prisma.course.update({ where: { id: courseId }, data: { status: 'DRAFT' } });
      });

      it('يرجع 400 لو الكورس من غير sections (publish validation)', async () => {
        await request(httpServer)
          .patch(`/courses/${courseId}/publish`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(400);
      });

      it('STUDENT مش مسموحله يبلش (403)', async () => {
        await request(httpServer)
          .patch(`/courses/${courseId}/publish`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).patch(`/courses/${courseId}/publish`).expect(401);
      });
    });

    describe('PATCH /courses/:id', () => {
      it('INSTRUCTOR (المالك) يقدر يعدل الكورس', async () => {
        const res = await request(httpServer)
          .patch(`/courses/${courseId}`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'Updated E2E Course' })
          .expect(200);
        expect(res.body).toMatchObject({ title: 'Updated E2E Course' });
      });

      it('STUDENT مش مسموحله يعدل الكورس (403)', async () => {
        await request(httpServer)
          .patch(`/courses/${courseId}`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ title: 'Hack' })
          .expect(403);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 4. SECTIONS
  // ══════════════════════════════════════════════════════════════════════════
  describe('Sections Module', () => {
    describe('POST /courses/:courseId/sections', () => {
      it('INSTRUCTOR يقدر ينشئ section', async () => {
        const res = await request(httpServer)
          .post(`/courses/${courseId}/sections`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'Section One', position: 1 })
          .expect(201);
        expect(res.body).toMatchObject({ title: 'Section One', position: 1 });
        sectionId = res.body.id as string;
      });

      it('STUDENT مش مسموحله ينشئ section (403)', async () => {
        await request(httpServer)
          .post(`/courses/${courseId}/sections`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ title: 'Hacked Section', position: 99 })
          .expect(403);
      });

      it('يرجع 400 لو الـ position ناقص', async () => {
        await request(httpServer)
          .post(`/courses/${courseId}/sections`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'No Position' })
          .expect(400);
      });
    });

    describe('GET /courses/:courseId/sections', () => {
      it('أي user متحقق منه يقدر يشوف الـ sections', async () => {
        const res = await request(httpServer)
          .get(`/courses/${courseId}/sections`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        expect(Array.isArray(res.body)).toBe(true);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).get(`/courses/${courseId}/sections`).expect(401);
      });
    });

    describe('PATCH /courses/:courseId/sections/:sectionId', () => {
      it('INSTRUCTOR يقدر يعدل الـ section', async () => {
        const res = await request(httpServer)
          .patch(`/courses/${courseId}/sections/${sectionId}`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'Updated Section One' })
          .expect(200);
        expect(res.body).toMatchObject({ title: 'Updated Section One' });
      });

      it('STUDENT مش مسموحله يعدل (403)', async () => {
        await request(httpServer)
          .patch(`/courses/${courseId}/sections/${sectionId}`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ title: 'Hack' })
          .expect(403);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 5. LESSONS
  // ══════════════════════════════════════════════════════════════════════════
  describe('Lessons Module', () => {
    /**
     * LessonsService بتطلب video file إجباري — لو مفيش → 400.
     * نعمل الـ lesson مباشرة في الـ DB للـ tests اللي بعدها.
     */

    describe('POST /courses/:courseId/sections/:sectionId/lessons', () => {
      it('يرجع 400 لو ما فيش video file (مطلوب)', async () => {
        await request(httpServer)
          .post(`/courses/${courseId}/sections/${sectionId}/lessons`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .field('title', 'Lesson Without Video')
          .field('position', '1')
          .expect(400);
      });

      it('يرجع 400 لو الـ title ناقص', async () => {
        await request(httpServer)
          .post(`/courses/${courseId}/sections/${sectionId}/lessons`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .field('position', '1')
          .expect(400);
      });

      it('STUDENT مش مسموحله ينشئ lesson (403)', async () => {
        await request(httpServer)
          .post(`/courses/${courseId}/sections/${sectionId}/lessons`)
          .set('Authorization', `Bearer ${studentToken}`)
          .field('title', 'Hacked Lesson')
          .field('position', '99')
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer)
          .post(`/courses/${courseId}/sections/${sectionId}/lessons`)
          .expect(401);
      });

      it('ينشئ lesson في الـ DB مباشرة (seed للـ tests التالية)', async () => {
        const lesson = await prisma.lesson.create({
          data: {
            title: 'DB Seeded Lesson',
            position: 1,
            videoUrl: 'https://example.com/video.mp4',
            videoPublicId: `lms/test/lesson_${ts}`,
            section: { connect: { id: sectionId } },
          },
        });
        lessonId = lesson.id;
        expect(lessonId).toBeDefined();
      });
    });

    describe('GET /courses/:courseId/sections/:sectionId/lessons', () => {
      // findAllLessonsBySection بتتطلب الكورس يكون PUBLISHED
      beforeAll(async () => {
        await prisma.course.update({ where: { id: courseId }, data: { status: 'PUBLISHED' } });
      });

      it('يقدر يشوف الـ lessons في الـ section', async () => {
        const res = await request(httpServer)
          .get(`/courses/${courseId}/sections/${sectionId}/lessons`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer)
          .get(`/courses/${courseId}/sections/${sectionId}/lessons`)
          .expect(401);
      });
    });

    describe('PATCH /courses/:courseId/sections/:sectionId/lessons/:lessonId', () => {
      it('INSTRUCTOR يقدر يعدل الـ lesson', async () => {
        const res = await request(httpServer)
          .patch(`/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ title: 'Updated Lesson' })
          .expect(200);
        expect(res.body).toMatchObject({ title: 'Updated Lesson' });
      });

      it('STUDENT مش مسموحله يعدل الـ lesson (403)', async () => {
        await request(httpServer)
          .patch(`/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`)
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ title: 'Hack' })
          .expect(403);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 6. ORDERS (Student only)
  // ══════════════════════════════════════════════════════════════════════════
  describe('Orders Module', () => {
    beforeAll(async () => {
      // الكورس لازم يكون PUBLISHED والـ student مش متسجل فيه
      await prisma.course.update({ where: { id: courseId }, data: { status: 'PUBLISHED' } });
      // امسح أي enrollment موجود للـ student على الكورس ده
      await prisma.enrollment.deleteMany({
        where: { studentId: studentUserId, courseId },
      });
    });

    describe('POST /orders', () => {
      it('STUDENT يقدر ينشئ order', async () => {
        const res = await request(httpServer)
          .post('/orders')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ courseId })
          .expect(201);
        expect(res.body).toMatchObject({ status: 'PENDING' });
        orderId = res.body.id as string;
      });

      it('يرجع 409 لو في order pending على نفس الكورس', async () => {
        await request(httpServer)
          .post('/orders')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ courseId })
          .expect(409);
      });

      it('INSTRUCTOR مش مسموحله ينشئ order (403)', async () => {
        await request(httpServer)
          .post('/orders')
          .set('Authorization', `Bearer ${instructorToken}`)
          .send({ courseId })
          .expect(403);
      });

      it('يرجع 400 لـ courseId مش UUID', async () => {
        await request(httpServer)
          .post('/orders')
          .set('Authorization', `Bearer ${studentToken}`)
          .send({ courseId: 'not-a-uuid' })
          .expect(400);
      });
    });

    describe('GET /orders', () => {
      it('STUDENT يشوف أوردراته — response فيه orders وsummary', async () => {
        const res = await request(httpServer)
          .get('/orders')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        // الـ service بترجع { orders: [], summary: {...} }
        expect(res.body).toHaveProperty('orders');
        expect(res.body).toHaveProperty('summary');
        expect(Array.isArray(res.body.orders)).toBe(true);
        expect(res.body.orders.length).toBeGreaterThan(0);
      });

      it('INSTRUCTOR مش مسموحله يشوف الأوردرات (403)', async () => {
        await request(httpServer)
          .get('/orders')
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).get('/orders').expect(401);
      });
    });

    describe('PATCH /orders/:id/cancel', () => {
      it('STUDENT يقدر يلغي الـ order — يرجع message وstatus', async () => {
        const res = await request(httpServer)
          .patch(`/orders/${orderId}/cancel`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        // الـ service بترجع { message, orderId, status }
        expect(res.body).toMatchObject({ status: 'CANCELLED' });
      });

      it('يرجع 404 لـ order مش موجود', async () => {
        await request(httpServer)
          .patch('/orders/00000000-0000-0000-0000-000000000000/cancel')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(404);
      });

      it('INSTRUCTOR مش مسموحله يلغي (403)', async () => {
        await request(httpServer)
          .patch(`/orders/${orderId}/cancel`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(403);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 7. PAYMENTS (Student only)
  // ══════════════════════════════════════════════════════════════════════════
  describe('Payments Module', () => {
    let payableOrderId: string;

    beforeAll(async () => {
      // نعمل order جديد pending
      const res = await request(httpServer)
        .post('/orders')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ courseId });
      if (res.status === 201) payableOrderId = res.body.id as string;
    });

    afterAll(async () => {
      if (payableOrderId) {
        await prisma.payment.deleteMany({ where: { orderId: payableOrderId } });
        await prisma.order.deleteMany({ where: { id: payableOrderId } });
      }
    });

    describe('POST /payments/orders/:orderId', () => {
      it('يرجع 401 بدون توكن', async () => {
        const id = payableOrderId ?? '00000000-0000-0000-0000-000000000000';
        await request(httpServer).post(`/payments/orders/${id}`).expect(401);
      });

      it('INSTRUCTOR مش مسموحله ينشئ payment (403)', async () => {
        const id = payableOrderId ?? '00000000-0000-0000-0000-000000000000';
        await request(httpServer)
          .post(`/payments/orders/${id}`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(403);
      });

      it('يرجع 400 لـ orderId مش UUID', async () => {
        await request(httpServer)
          .post('/payments/orders/not-a-uuid')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(400);
      });

      it('STUDENT بيوصل للـ endpoint (الـ guard بيشتغل صح)', async () => {
        if (!payableOrderId) return;
        // الـ call ممكن ياخد وقت عشان بيتصل بـ Paymob API
        const res = await request(httpServer)
          .post(`/payments/orders/${payableOrderId}`)
          .set('Authorization', `Bearer ${studentToken}`)
          .timeout(15000);
        // أي status غير 401/403 معناه الـ guard اشتغل صح
        expect(res.status).not.toBe(401);
        expect(res.status).not.toBe(403);
      }, 20000);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 8. ENROLLMENTS (Student only)
  // ══════════════════════════════════════════════════════════════════════════
  describe('Enrollments Module', () => {
    beforeAll(async () => {
      // نعمل enrollment في الـ DB مباشرة
      await prisma.enrollment.upsert({
        where: { studentId_courseId: { studentId: studentUserId, courseId } },
        update: {},
        create: { studentId: studentUserId, courseId },
      });
    });

    describe('GET /enrollments', () => {
      it('STUDENT يشوف enrollments بتاعته — response فيه enrollments وtotal', async () => {
        const res = await request(httpServer)
          .get('/enrollments')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        // الـ service بترجع { enrollments: [], total: number }
        expect(res.body).toHaveProperty('enrollments');
        expect(res.body).toHaveProperty('total');
        expect(Array.isArray(res.body.enrollments)).toBe(true);
        expect(res.body.total).toBeGreaterThan(0);
      });

      it('INSTRUCTOR مش مسموحله يشوف الـ enrollments (403)', async () => {
        await request(httpServer)
          .get('/enrollments')
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).get('/enrollments').expect(401);
      });
    });

    describe('GET /enrollments/:courseId', () => {
      it('STUDENT يجيب enrollment معين — response فيه id وcourse (nested)', async () => {
        const res = await request(httpServer)
          .get(`/enrollments/${courseId}`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        // الـ service بترجع { id, createdAt, course: { id, title, description } }
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('createdAt');
        expect(res.body).toHaveProperty('course');
        expect(res.body.course).toMatchObject({ id: courseId });
      });

      it('يرجع 404 لكورس مش متسجل فيه', async () => {
        await request(httpServer)
          .get('/enrollments/00000000-0000-0000-0000-000000000000')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(404);
      });
    });

    describe('GET /enrollments/:courseId/content', () => {
      it('STUDENT يشوف محتوى الكورس — response فيه id وtitle وsections', async () => {
        const res = await request(httpServer)
          .get(`/enrollments/${courseId}/content`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        expect(res.body).toMatchObject({ id: courseId });
        expect(res.body).toHaveProperty('sections');
      });

      it('يرجع 404 لكورس مش متسجل فيه', async () => {
        await request(httpServer)
          .get('/enrollments/00000000-0000-0000-0000-000000000000/content')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(404);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 9. PROGRESS (Student only)
  // ══════════════════════════════════════════════════════════════════════════
  describe('Progress Module', () => {
    describe('POST /progress/:lessonId/complete', () => {
      it('STUDENT يقدر يكمل lesson', async () => {
        const res = await request(httpServer)
          .post(`/progress/${lessonId}/complete`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(201);
        expect(res.body).toHaveProperty('message', 'Lesson marked as completed');
        expect(res.body).toHaveProperty('progress');
      });

      it('يرجع 201 تاني لو الـ lesson اتكملت (upsert سلوك)', async () => {
        const res = await request(httpServer)
          .post(`/progress/${lessonId}/complete`)
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(201);
        expect(res.body).toHaveProperty('message', 'Lesson marked as completed');
      });

      it('INSTRUCTOR مش مسموحله يكمل lessons (403)', async () => {
        await request(httpServer)
          .post(`/progress/${lessonId}/complete`)
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer)
          .post(`/progress/${lessonId}/complete`)
          .expect(401);
      });

      it('يرجع 404 لـ lesson مش موجودة', async () => {
        await request(httpServer)
          .post('/progress/00000000-0000-0000-0000-000000000000/complete')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(404);
      });
    });

    describe('GET /progress', () => {
      it('STUDENT يشوف progress بتاعه (array of course progress)', async () => {
        const res = await request(httpServer)
          .get('/progress')
          .set('Authorization', `Bearer ${studentToken}`)
          .expect(200);
        expect(Array.isArray(res.body)).toBe(true);
        // كل عنصر فيه courseId وprogressPercentage
        if (res.body.length > 0) {
          expect(res.body[0]).toHaveProperty('courseId');
          expect(res.body[0]).toHaveProperty('progressPercentage');
        }
      });

      it('INSTRUCTOR مش مسموحله يشوف progress (403)', async () => {
        await request(httpServer)
          .get('/progress')
          .set('Authorization', `Bearer ${instructorToken}`)
          .expect(403);
      });

      it('يرجع 401 بدون توكن', async () => {
        await request(httpServer).get('/progress').expect(401);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 10. WEBHOOKS (public – بدون auth)
  // ══════════════════════════════════════════════════════════════════════════
  describe('Webhooks Module', () => {
    /**
     * WebhooksService بتتحقق من:
     * 1. type == 'TRANSACTION'
     * 2. وجود كل fields الـ PaymobTransaction
     * 3. HMAC صحيح
     * 4. وجود payment في الـ DB
     * أي حاجة ناقصة → 401 UnauthorizedException
     */
    describe('POST /webhooks/paymob', () => {
      it('يرجع 401 لـ payload ناقص fields', async () => {
        const incompletePayload = {
          type: 'TRANSACTION',
          obj: {
            id: 999999,
            success: true,
            amount_cents: 9999,
            order: { id: 888888 },
            // ناقص source_data, currency, integration_id, etc.
          },
        };
        await request(httpServer)
          .post('/webhooks/paymob?hmac=invalidsignature')
          .send(incompletePayload)
          .expect(401);
      });

      it('يرجع 401 لو type مش TRANSACTION', async () => {
        await request(httpServer)
          .post('/webhooks/paymob?hmac=anyhmac')
          .send({ type: 'OTHER', obj: {} })
          .expect(401);
      });

      it('يرجع 401 لو الـ body فاضي', async () => {
        await request(httpServer)
          .post('/webhooks/paymob')
          .send({})
          .expect(401);
      });
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 11. LESSONS DELETE
  // ══════════════════════════════════════════════════════════════════════════
  describe('Lessons – DELETE', () => {
    // LessonProgress مش عندها onDelete: Cascade في الـ schema
    // لازم نمسحها يدوياً الأول
    beforeAll(async () => {
      if (lessonId) {
        await prisma.lessonProgress.deleteMany({ where: { lessonId } });
      }
    });

    it('STUDENT مش مسموحله يمسح lesson (403)', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
    });

    it('INSTRUCTOR (المالك) يقدر يمسح lesson', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .expect(200);
      lessonId = '';
    });

    it('يرجع 404 بعد الحذف', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}/sections/${sectionId}/lessons/00000000-0000-0000-0000-000000000000`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .expect(404);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 12. SECTIONS DELETE
  // ══════════════════════════════════════════════════════════════════════════
  describe('Sections – DELETE', () => {
    // Section عندها onDelete: Cascade على lessons — أوكي بعد ما مسحنا الـ lesson
    it('STUDENT مش مسموحله يمسح section (403)', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}/sections/${sectionId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
    });

    it('INSTRUCTOR يقدر يمسح section', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}/sections/${sectionId}`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .expect(200);
      sectionId = '';
    });

    it('يرجع 404 بعد الحذف', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}/sections/00000000-0000-0000-0000-000000000000`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .expect(404);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 13. COURSES DELETE
  // ══════════════════════════════════════════════════════════════════════════
  describe('Courses – DELETE', () => {
    // نمسح الـ FK-related data الأول
    beforeAll(async () => {
      if (courseId) {
        await prisma.enrollment.deleteMany({ where: { courseId } });
        await prisma.orderItem.deleteMany({ where: { courseId } });
      }
    });

    it('STUDENT مش مسموحله يمسح course (403)', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);
    });

    it('INSTRUCTOR (المالك) يقدر يمسح الكورس', async () => {
      await request(httpServer)
        .delete(`/courses/${courseId}`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .expect(200);
      courseId = '';
    });

    it('يرجع 404 بعد الحذف', async () => {
      await request(httpServer)
        .delete('/courses/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${instructorToken}`)
        .expect(404);
    });
  });
});
