import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { ActorContext } from "./actor-context";

type ActorRequest = {
  actor?: ActorContext;
};

export const CurrentActor = createParamDecorator(
  (_data: unknown, context: ExecutionContext): ActorContext => {
    const request = context.switchToHttp().getRequest<ActorRequest>();
    if (!request.actor) {
      throw new Error("Actor context is unavailable");
    }
    return request.actor;
  }
);
