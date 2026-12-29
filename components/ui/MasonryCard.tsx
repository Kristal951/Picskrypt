import { Picture } from "@/types/Photo";
import PhotoCard from "./PhotoCard";

export const MasonryCard = ({
  data,
  index,
}: {
  data: Picture;
  index: number;
  width: number;
}) => <PhotoCard photo={data} priority={index < 4} />;