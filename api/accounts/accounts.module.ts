import { Module } from "@nestjs/common";
import { AccountsService } from "./accounts.service";
import { AdminsController } from "./admins.controller";
import { AdminsService } from "./admins.service";
import { AuthController } from "./auth.controller";
import { BirthDateService } from "./birth-date.service";
import { LockoutService } from "./lockout.service";
import { MeController } from "./me.controller";
import { RecoveryService } from "./recovery.service";
import { SessionsService } from "./sessions.service";

@Module({
  controllers: [AuthController, MeController, AdminsController],
  providers: [AccountsService, AdminsService, BirthDateService, LockoutService, RecoveryService, SessionsService],
  exports: [SessionsService],
})
export class AccountsModule {}
