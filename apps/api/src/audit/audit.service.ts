import { Inject, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";

type AuditClient = Pick<PrismaService | Prisma.TransactionClient, "auditLog">;

type AuditInput = {
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
};

@Injectable()
export class AuditService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async record(actor: ActorContext, input: AuditInput, client: AuditClient = this.prisma) {
    await client.auditLog.create({
      data: {
        actorUserId: actor.userId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: input.metadata ?? Prisma.JsonNull
      }
    });
  }
}
