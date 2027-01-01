import { Module } from "@nestjs/common";
import { CatalogModule } from "../catalog/catalog.module";
import { ReadingController } from "./reading.controller";
import { ReadingService } from "./reading.service";

@Module({
  imports: [CatalogModule],
  controllers: [ReadingController],
  providers: [ReadingService],
})
export class ReadingModule {}
