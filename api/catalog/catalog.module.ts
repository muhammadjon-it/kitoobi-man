import { Module } from "@nestjs/common";
import { AccessService } from "./access.service";
import { BooksService } from "./books.service";
import { CatalogueController } from "./catalogue.controller";
import { CatalogueService } from "./catalogue.service";
import { ChapterFinder } from "./chapter-finder.service";
import { ChaptersService } from "./chapters.service";
import { DictionariesController } from "./dictionaries.controller";
import { DictionariesService } from "./dictionaries.service";
import { OwnerBooksController } from "./owner-books.controller";
import { VersionsService } from "./versions.service";

@Module({
  controllers: [CatalogueController, OwnerBooksController, DictionariesController],
  providers: [AccessService, BooksService, CatalogueService, ChapterFinder, ChaptersService, DictionariesService, VersionsService],
})
export class CatalogModule {}
