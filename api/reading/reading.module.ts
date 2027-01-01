import { Module } from "@nestjs/common";
import { CatalogModule } from "../catalog/catalog.module";
import { PlacesService } from "./places.service";
import { ReadingController } from "./reading.controller";
import { ReadingService } from "./reading.service";

@Module({
  imports: [CatalogModule],
  controllers: [ReadingController],
  providers: [PlacesService, ReadingService],
})
export class ReadingModule {}
