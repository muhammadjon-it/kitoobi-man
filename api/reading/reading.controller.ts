import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import type { SessionUser } from "@/shared/roles";
import { Me } from "../common/request";
import { ReadingService } from "./reading.service";

@Controller("api")
export class ReadingController {
  constructor(private readonly reading: ReadingService) {}

  @Get("books/:id/read")
  open(@Me() reader: SessionUser | null, @Param("id") id: string) {
    return this.reading.open(reader, Number(id));
  }

  /** One page as a picture. The browser keeps nothing, so a book that closes stays closed (003-D6). */
  @Get("books/:id/pages/:n")
  async page(@Me() reader: SessionUser | null, @Param("id") id: string, @Param("n") n: string, @Query("v") version: string | undefined, @Res() response: Response) {
    const picture = await this.reading.page(reader, Number(id), Number(n), version === undefined ? null : Number(version));
    response.set({ "cache-control": "private, no-store", "content-type": "image/webp" }).send(picture);
  }
}
