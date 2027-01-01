import { Controller, Get, Param, Put, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import type { SessionUser } from "@/shared/roles";
import { Needs } from "../common/access.guard";
import { JsonBody, Me } from "../common/request";
import { PlacesService } from "./places.service";
import { ReadingService } from "./reading.service";

@Controller("api")
export class ReadingController {
  constructor(
    private readonly reading: ReadingService,
    private readonly places: PlacesService,
  ) {}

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
  @Put("books/:id/position")
  save(@Me() reader: SessionUser | null, @Param("id") id: string, @JsonBody() body: Record<string, unknown>) {
    return this.places.save(reader, Number(id), body);
  }

  @Get("me/books")
  @Needs("user")
  async mine(@Me() reader: SessionUser) {
    return { books: await this.places.mine(reader) };
  }
}
