import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { BuildStatus } from '../enums/build-status';

@Injectable()
export class LikeService {
    constructor(private readonly prisma: PrismaService) {}

    async likeBuild(buildId: string, userId: string) {
        const build = await this.prisma.build.findUnique({
            where: { id: buildId },
            select: { status: true },
        });

        if (!build || build.status !== BuildStatus.PUBLISHED) {
            throw new NotFoundException('Build not found');
        }

        try {
            return await this.prisma.buildLike.create({
                data: {
                    userId,
                    buildId,
                },
            });
        } catch (e) {
            if (e.code === 'P2002') {
                throw new ConflictException('You already liked this build');
            }

            throw e;
        }
    }

    cancelLike(buildId: string, userId: string) {
        return this.prisma.buildLike.delete({
            where: {
                userId_buildId: {
                    userId,
                    buildId,
                },
            },
        });
    }
}
