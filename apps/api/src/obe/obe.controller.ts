import { Controller, Get, Inject } from "@nestjs/common";
import { ObeService } from "./obe.service";

@Controller("obe")
export class ObeController {
  constructor(@Inject(ObeService) private readonly obeService: ObeService) {}

  @Get("foundation")
  getFoundation() {
    return this.obeService.getFoundation();
  }
}
