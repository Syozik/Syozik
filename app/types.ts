export interface imagesInfo {
    images: Record<
        string,
        {
            date: string;
            comment: string;
            tags: string[];
            width: number;
            height: number;
        }
    >;
    tags: Record<string, string[]>;
}
