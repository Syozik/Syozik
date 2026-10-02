export interface imagesInfo {
    images: Record<
        string,
        {
            date: string;
            comment: string;
            tags: string[];
            width: number;
            height: number;
            blurDataURL?: string;
        }
    >;
    tags: Record<string, string[]>;
}

export interface Blog {
    source: string;
    title: string;
    date: Date;
    isPinned?: boolean;
}
