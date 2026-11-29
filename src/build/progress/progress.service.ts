import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { BuildStatus } from '../enums/build-status';
import { BuildProgressStatus } from '../enums/build-progress-status';

@Injectable()
export class ProgressService {
    constructor(private readonly prisma: PrismaService) {}

    async save(buildId: string, userId: string, percent: number) {
        const build = await this.prisma.build.findUnique({
            where: { id: buildId },
            select: { status: true },
        });

        if (!build || build.status !== BuildStatus.PUBLISHED) {
            throw new NotFoundException('Build not found');
        }

        const status = percent === 100
            ? BuildProgressStatus.COMPLETED
            : BuildProgressStatus.IN_PROGRESS;

        return this.prisma.buildProgress.upsert({
            where: {
                userId_buildId: {
                    userId,
                    buildId,
                },
            },
            create: {
                userId,
                buildId,
                percent,
                status,
            },
            update: {
                percent,
                status,
            },
        });
    }

    async list(
        userId: string,
        page: number,
        limit: number,
        status?: BuildProgressStatus,
    ) {
        const skip = (page - 1) * limit;

        const where = {
            userId,
            ...(status && { status }),
        };

        const [progress, total] = await Promise.all([
            this.prisma.buildProgress.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    updatedAt: 'desc',
                },
                include: {
                    build: {
                        select: {
                            id: true,
                            title: true,
                            status: true,
                            photos: true,
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    avatarUrl: true,
                                },
                            },
                        },
                    },
                },
            }),
            this.prisma.buildProgress.count({ where }),
        ]);

        const totalPages = Math.ceil(total / limit);

        return {
            data: progress,
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        };
    }
}
