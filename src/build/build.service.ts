import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "prisma/prisma.service";
import { CreateBuildDto } from "./dto/create-build.dto";
import { BuildSort } from "./enums/build-sort";
import { BuildStatus } from "./enums/build-status";
import { FilesService } from "src/files/files.service";
import { UpdateBuildDto } from "./dto/update-build.dto";

@Injectable()
export class BuildService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly fileService: FilesService
    ) { }

    async getBuilds(
        page: number,
        limit: number,
        search?: string,
        userId?: string,
        sort?: BuildSort,
        categoryId?: string,
        tags?: string
    ) {
        const skip = (page - 1) * limit;

        const orderBy = {
            [BuildSort.NEWEST]: {
                createdAt: 'desc' as const,
            },
            [BuildSort.OLDEST]: {
                createdAt: 'asc' as const
            },
            [BuildSort.POPULAR]: {
                likes: {
                    _count: 'desc' as const
                }
            },
            [BuildSort.UNPOPULAR]: {
                likes: {
                    _count: 'asc' as const
                }
            },
        }[sort ?? BuildSort.NEWEST];

        const where = {
            status: BuildStatus.PUBLISHED,

            ...(search && {
                OR: [
                    {
                        title: {
                            contains: search,
                            mode: 'insensitive' as const,
                        },
                    },
                    {
                        description: {
                            contains: search,
                            mode: 'insensitive' as const,
                        },
                    },
                ],
            }),

            ...(categoryId && { categoryId }),

            ...(tags && {
                AND: tags.split(',').map((tag) => ({
                    tags: {
                        some: {
                            tag: {
                                slug: tag,
                            },
                        },
                    },
                })),
            }),
        };

        const [builds, total] = await Promise.all([
            this.prisma.build.findMany({
                where,
                skip,
                take: limit,

                orderBy,
                include: {
                    category: true,
                    tags: {
                        include: {
                            tag: true
                        }
                    },
                    user: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true
                        },
                    },
                    _count: {
                        select: {
                            likes: true,
                            comments: true
                        }
                    }
                }
            }),

            this.prisma.build.count({ where }),
        ]);

        const buildIds = builds.map(build => build.id);
        let likedBuildIds = new Set<string>();
        let progressByBuildId = new Map<string, { percent: number; status: string }>();

        if (userId) {
            const [userLikes, userProgress] = await Promise.all([
                this.prisma.buildLike.findMany({
                    where: {
                        userId,
                        buildId: {
                            in: buildIds,
                        },
                    },
                    select: {
                        buildId: true
                    }
                }),
                this.prisma.buildProgress.findMany({
                    where: {
                        userId,
                        buildId: {
                            in: buildIds,
                        },
                    },
                    select: {
                        buildId: true,
                        percent: true,
                        status: true,
                    },
                }),
            ]);

            likedBuildIds = new Set(
                userLikes.map(like => like.buildId)
            );
            progressByBuildId = new Map(
                userProgress.map(progress => [progress.buildId, {
                    percent: progress.percent,
                    status: progress.status,
                }]),
            );
        }

        const result = builds.map(build => ({
            ...build,
            isLiked: likedBuildIds.has(build.id),
            progress: progressByBuildId.get(build.id) ?? null,
        }))

        const totalPages = Math.ceil(total / limit);

        return {
            data: result,
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            }
        }
    }

    async getMyBuilds(
        userId: string,
        page: number,
        limit: number,
        status?: BuildStatus,
    ) {
        const skip = (page - 1) * limit;

        const where = {
            userId,
            ...(status && { status }),
        };

        const [builds, total] = await Promise.all([
            this.prisma.build.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    updatedAt: 'desc',
                },
                include: {
                    category: true,
                    tags: {
                        include: {
                            tag: true,
                        },
                    },
                    _count: {
                        select: {
                            likes: true,
                            comments: true,
                        },
                    },
                },
            }),
            this.prisma.build.count({ where }),
        ]);

        const totalPages = Math.ceil(total / limit);

        return {
            data: builds,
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

    async createBuild(
        data: CreateBuildDto,
        userId: string,
    ) {
        const status = data.status ?? BuildStatus.DRAFT;
        this.assertAuthorCanSetStatus(status);

        if (status === BuildStatus.PUBLISHED) {
            this.assertPublishable(data);
        }

        const tags = await this.upsertTags(data.tags ?? []);

        return this.prisma.build.create({
            data: {
                title: data.title,
                description: data.description,
                photos: data.photos ?? [],
                schematicUrl: data.schematicUrl,
                status,
                publishedAt: status === BuildStatus.PUBLISHED ? new Date() : null,

                userId,
                categoryId: data.categoryId,

                tags: {
                    create: tags.map((tag) => ({
                        tagId: tag.id,
                    })),
                },
            },

            include: {
                category: true,

                tags: {
                    include: {
                        tag: true,
                    },
                },

                user: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                    },
                },

                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
            },
        });
    }

    async getBuild(id: string, userId?: string) {
        const build = await this.prisma.build.findUnique({
            where: {
                id,
            },
            include: {
                category: true,
                tags: {
                    include: {
                        tag: true
                    }
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
            },
        });

        if (!build) {
            throw new NotFoundException('Build not found');
        }

        const isOwner = userId != null && build.userId === userId;

        if (build.status !== BuildStatus.PUBLISHED && !isOwner) {
            throw new NotFoundException('Build not found');
        }

        let isLiked = false;
        let progress: { percent: number; status: string } | null = null;

        if (userId) {
            const [like, savedProgress] = await Promise.all([
                this.prisma.buildLike.findUnique({
                    where: {
                        userId_buildId: {
                            userId,
                            buildId: id,
                        },
                    },
                }),
                this.prisma.buildProgress.findUnique({
                    where: {
                        userId_buildId: {
                            userId,
                            buildId: id,
                        },
                    },
                    select: {
                        percent: true,
                        status: true,
                    },
                }),
            ]);

            isLiked = !!like;
            progress = savedProgress;
        }

        return {
            ...build,
            isLiked,
            progress,
        };
    }

    async editBuild(id: string, userId: string, data: UpdateBuildDto) {
        const build = await this.prisma.build.findFirst({
            where: {
                id,
                userId
            },
            include: {
                tags: true
            }
        });

        if (!build) {
            throw new NotFoundException('Build not found');
        }

        if (build.status === BuildStatus.BLOCKED) {
            throw new ForbiddenException('This build is blocked');
        }

        if (data.status) {
            this.assertAuthorCanSetStatus(data.status);
        }

        const nextStatus = data.status ?? build.status;

        if (nextStatus === BuildStatus.PUBLISHED) {
            this.assertPublishable({
                title: data.title !== undefined ? data.title : build.title ?? undefined,
                description: data.description !== undefined ? data.description : build.description ?? undefined,
                schematicUrl: data.schematicUrl !== undefined ? data.schematicUrl : build.schematicUrl ?? undefined,
                categoryId: data.categoryId !== undefined ? data.categoryId : build.categoryId ?? undefined,
            });
        }

        const filesToDelete: string[] = [];

        if (data.photos !== undefined) {
            filesToDelete.push(
                ...build.photos.filter((photo) => !data.photos!.includes(photo)),
            );
        }

        if (
            data.schematicUrl !== undefined &&
            build.schematicUrl &&
            build.schematicUrl !== data.schematicUrl
        ) {
            filesToDelete.push(build.schematicUrl);
        }

        if (data.tags) {
            const tags = await this.upsertTags(data.tags);

            await this.prisma.buildTag.deleteMany({
                where: {
                    buildId: build.id,
                },
            });

            if (tags.length > 0) {
                await this.prisma.buildTag.createMany({
                    data: tags.map((tag) => ({
                        buildId: build.id,
                        tagId: tag.id,
                    })),
                });
            }
        }

        await Promise.all(
            filesToDelete.map((key) => this.fileService.deleteFile(key))
        )

        return this.prisma.build.update({
            where: { id: build.id },
            data: {
                ...(data.title !== undefined && { title: data.title }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.photos !== undefined && { photos: data.photos }),
                ...(data.schematicUrl !== undefined && { schematicUrl: data.schematicUrl }),
                ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
                ...(data.status !== undefined && { status: data.status }),
                ...(nextStatus === BuildStatus.PUBLISHED && !build.publishedAt && {
                    publishedAt: new Date(),
                }),
            },
        })
    }

    async deleteBuild(id: string, userId: string) {
        const build = await this.prisma.build.findFirst({
            where: {
                id,
                userId
            }
        });

        if (!build) {
            throw new NotFoundException('Build not found');
        }

        if (build.status === BuildStatus.BLOCKED) {
            throw new ForbiddenException('This build is blocked');
        }

        const filesToDelete = [
            ...build.photos,
        ];

        if (build.schematicUrl) {
            filesToDelete.push(build.schematicUrl);
        }

        await Promise.all(
            filesToDelete.map((key) =>
                this.fileService.deleteFile(key),
            ),
        );

        return this.prisma.build.delete({
            where: {
                id
            }
        })
    }

    private assertAuthorCanSetStatus(status: BuildStatus) {
        if (status === BuildStatus.BLOCKED) {
            throw new ForbiddenException('You cannot block a build');
        }
    }

    private assertPublishable(build: {
        title?: string | null;
        description?: string | null;
        schematicUrl?: string | null;
        categoryId?: string | null;
    }) {
        if (!build.title?.trim()) {
            throw new BadRequestException('Title is required to publish');
        }

        if (build.description == null) {
            throw new BadRequestException('Description is required to publish');
        }

        if (!build.schematicUrl) {
            throw new BadRequestException('Schematic is required to publish');
        }

        if (!build.categoryId) {
            throw new BadRequestException('Category is required to publish');
        }
    }

    private upsertTags(tagNames: string[]) {
        return Promise.all(
            tagNames.map((tag) => {
                const slug = tag.trim().toLowerCase();

                return this.prisma.tag.upsert({
                    where: {
                        slug,
                    },
                    update: {},
                    create: {
                        name: tag.trim(),
                        slug,
                    },
                });
            }),
        );
    }
}