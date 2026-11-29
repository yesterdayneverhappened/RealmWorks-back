export enum BuildStatus {
    DRAFT = 'DRAFT',
    PUBLISHED = 'PUBLISHED',
    HIDDEN = 'HIDDEN',
    BLOCKED = 'BLOCKED',
}

export const AUTHOR_BUILD_STATUSES = [
    BuildStatus.DRAFT,
    BuildStatus.PUBLISHED,
    BuildStatus.HIDDEN,
] as const;
