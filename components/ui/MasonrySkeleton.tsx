const SKELETON_HEIGHTS = [
    280, 360, 240, 320,
    380, 260, 340, 290,
    250, 350, 300, 390,
];

type Props = {
    count?: number;
};

const MasonrySkeleton = ({ count = 12 }: Props) => {
    return (
        <div className="columns-2 gap-3 md:columns-3 lg:columns-4">
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="mb-3 break-inside-avoid overflow-hidden rounded-xl bg-muted-foreground/30 animate-pulse"
                    style={{
                        height: SKELETON_HEIGHTS[index % SKELETON_HEIGHTS.length],
                    }}
                />
            ))}
        </div>
    );
};

export default MasonrySkeleton;