// const getUVIndex = (uv) => {
//   if (!Number.isFinite(uv) || uv < 0) {
//     return {
//       level: "Unavailable",
//       color: "text-gray-400"
//     };
//   }

//   const index = Math.round(uv);

//   switch (true) {
//     case index <= 2:
//       return {
//         level: "Low",
//         color: "text-green-400"
//       };

//     case index <= 5:
//       return {
//         level: "Moderate",
//         color: "text-yellow-400"
//       };

//     case index <= 7:
//       return {
//         level: "High",
//         color: "text-orange-400"
//       };

//     case index <= 10:
//       return {
//         level: "Very High",
//         color: "text-red-400"
//       };

//     default:
//       return {
//         level: "Extreme",
//         color: "text-purple-400"
//       };
//   }
// };

// export default getUVIndex;