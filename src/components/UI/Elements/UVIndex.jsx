import {
  getUVLevel,
  getUVColour
} from "../../shared/util/uvIndex.js";

const UVIndex = ({ uv }) => {
  const isValid = Number.isFinite(uv) && uv >= 0;

  const level = getUVLevel(uv);
  const colour = getUVColour(uv);

  return (
    <div className="flex items-center gap-2">
      <span>UV Index:</span>

      <span className={`font-semibold ${colour}`}>
        {isValid ? Math.round(uv) : "-"}
      </span>

      <span className={`text-sm ${colour}`}>
        {level}
      </span>
    </div>
  );
};

export default UVIndex;