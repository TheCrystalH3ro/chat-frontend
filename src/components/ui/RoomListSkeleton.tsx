import Skeleton from "./Skeleton";

function RoomListSkeleton()
{
    return (
        <div className="flex flex-col gap-1 p-2">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
                    <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                        <Skeleton className="w-24 h-3" />
                        <Skeleton className="w-40 h-3" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default RoomListSkeleton;