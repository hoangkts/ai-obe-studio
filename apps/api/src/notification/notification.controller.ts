import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { MembershipRole, NotificationStatus } from "@prisma/client";
import { ActorContext, STUDIO_AUTHOR_ROLES, STUDIO_READ_ROLES } from "../authz/actor-context";
import { CurrentActor } from "../authz/current-actor.decorator";
import { RequireRoles } from "../authz/require-roles.decorator";
import { CreateNotificationDto, UpdateNotificationDto } from "./notification.dto";
import { NotificationService } from "./notification.service";

@Controller("notifications")
export class NotificationController {
  constructor(@Inject(NotificationService) private readonly notifications: NotificationService) {}

  @Get()
  @RequireRoles(...STUDIO_READ_ROLES)
  listNotifications(
    @Query("recipientUserId") recipientUserId?: string,
    @Query("recipientRole") recipientRole?: MembershipRole,
    @Query("status") status?: NotificationStatus
  ) {
    return this.notifications.listNotifications(recipientUserId, recipientRole, status);
  }

  @Post()
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  createNotification(@CurrentActor() actor: ActorContext, @Body() dto: CreateNotificationDto) {
    return this.notifications.createNotification(actor, dto);
  }

  @Get(":id")
  @RequireRoles(...STUDIO_READ_ROLES)
  getNotification(@Param("id") id: string) {
    return this.notifications.getNotification(id);
  }

  @Patch(":id")
  @RequireRoles(...STUDIO_AUTHOR_ROLES)
  updateNotification(
    @CurrentActor() actor: ActorContext,
    @Param("id") id: string,
    @Body() dto: UpdateNotificationDto
  ) {
    return this.notifications.updateNotification(actor, id, dto);
  }

  @Post(":id/read")
  @RequireRoles(...STUDIO_READ_ROLES)
  markRead(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.notifications.markRead(actor, id);
  }

  @Post(":id/archive")
  @RequireRoles(...STUDIO_READ_ROLES)
  archiveNotification(@CurrentActor() actor: ActorContext, @Param("id") id: string) {
    return this.notifications.archiveNotification(actor, id);
  }
}
