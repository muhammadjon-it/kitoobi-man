import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { AccountsModule } from "./accounts/accounts.module";
import { CatalogModule } from "./catalog/catalog.module";
import { AccessGuard } from "./common/access.guard";
import { AnswerInterceptor, RefusalFilter } from "./common/answer";
import { OutboxController } from "./ports/outbox.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { ReadingModule } from "./reading/reading.module";

@Module({
  imports: [PrismaModule, AccountsModule, CatalogModule, ReadingModule],
  controllers: [OutboxController],
  providers: [
    { provide: APP_GUARD, useClass: AccessGuard },
    { provide: APP_INTERCEPTOR, useClass: AnswerInterceptor },
    { provide: APP_FILTER, useClass: RefusalFilter },
  ],
})
export class AppModule {}
