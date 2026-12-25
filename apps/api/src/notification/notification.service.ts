import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { MembershipRole, NotificationStatus, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.service";
import { ActorContext } from "../authz/actor-context";
import { PrismaService } from "../prisma/prisma.service";
import { CreateNotificationDto, UpdateNotificationDto } from "./notification.dto";

const notificationSelect = {
  id: true,
  recipientUserId: true,
  recipientRole: true,
  title: true,
  message: true,
  entityType: true,
  entityId: true,
  status: true,
  readAt: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.NotificationSelect;

@Injectable()
export class NotificationService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService
  ) {}

  listNotifications(recipientUserId?: string, recipientRole?: MembershipRole, status?: NotificationStatus) {
    return this.prisma.notification.findMany({
      where: {
        ...(recipientUserId ? { recipientUserId } : {}),
        ...(recipientRole ? { recipientRole } : {}),
        ...(status ? { status } : {})
      },
      select: notificationSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  async getNotification(id: string) {
    return this.requireRecord(
      await this.prisma.notification.findUnique({ where: { id }, select: notificationSelect }),
      "Notification"
    );
  }

  createNotification(actor: ActorContext, dto: CreateNotificationDto) {
    return this.prisma.$transaction(async (tx) => {
      if (!dto.recipientUserId && !dto.recipientRole) {
        throw new BadRequestException("Notification requires a recipient user or role.");
      }

      const record = await tx.notification.create({ data: dto, select: notificationSelect });
      await this.audit.record(actor, this.auditInput("created", "Notification", record.id), tx);
      return record;
    });
  }

  updateNotification(actor: ActorContext, id: string, dto: UpdateNotificationDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureNotification(id, tx);
      const record = await tx.notification.update({ where: { id }, data: dto, select: notificationSelect });
      await this.audit.record(actor, this.auditInput("updated", "Notification", record.id), tx);
      return record;
    });
  }

  markRead(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureNotification(id, tx);
      const record = await tx.notification.update({
        where: { id },
        data: { status: NotificationStatus.READ, readAt: new Date() },
        select: notificationSelect
      });
      await this.audit.record(actor, this.auditInput("read", "Notification", record.id), tx);
      return record;
    });
  }

  archiveNotification(actor: ActorContext, id: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.ensureNotification(id, tx);
      const record = await tx.notification.update({
        where: { id },
        data: { status: NotificationStatus.ARCHIVED },
        select: notificationSelect
      });
      await this.audit.record(actor, this.auditInput("archived", "Notification", record.id), tx);
      return record;
    });
  }

  private requireRecord<T>(record: T | null, entityType: string): T {
    if (!record) {
      throw new NotFoundException(`${entityType} was not found.`);
    }
    return record;
  }

  private async ensureNotification(id: string, tx: Prisma.TransactionClient) {
    return this.requireRecord(
      await tx.notification.findUnique({ where: { id }, select: { id: true } }),
      "Notification"
    );
  }

  private auditInput(action: string, entityType: string, entityId: string) {
    return { action: `${entityType}.${action}`, entityType, entityId };
  }
}
