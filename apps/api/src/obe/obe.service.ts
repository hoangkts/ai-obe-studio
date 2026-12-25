import { Injectable } from "@nestjs/common";
import { getObeFoundation } from "@ai-obe/shared";

@Injectable()
export class ObeService {
  getFoundation() {
    return {
      product: "AI-OBE Studio Platform",
      implementationPriority: "OBE Core",
      ...getObeFoundation()
    };
  }
}
