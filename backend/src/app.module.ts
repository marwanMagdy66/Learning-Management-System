import { Module } from '@nestjs/common';
// import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import { CoursesModule } from './courses/courses.module.js';
import { SectionsModule } from './sections/sections.module.js';
import { LessonsModule } from './lessons/lessons.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentsService } from './payments/payments.service.js';
import { PaymentsModule } from './payments/payments.module.js';
import { EnrollmentsModule } from './enrollments/enrollments.module.js';
import { ProgressModule } from './progress/progress.module.js';
import { StorageModule } from './storage/storage.module.js';
import { EmailModule } from './email/email.module.js';
import { RateLimitService } from './rate-limit/rate-limit.service.js';
import { RateLimitModule } from './rate-limit/rate-limit.module.js';
// export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    
    OrdersModule,
    UsersModule,
    PrismaModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CoursesModule,
    SectionsModule,
    LessonsModule,
    OrdersModule,
    PaymentsModule,
    EnrollmentsModule,
    ProgressModule,
    StorageModule,
    EmailModule,
    RateLimitModule,
  ],
  controllers: [AppController],
  providers: [AppService, RateLimitService],
})
export class AppModule {}
