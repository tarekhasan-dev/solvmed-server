export const chamberDays = (doctorId: string) => (parseInt(doctorId.slice(-1), 16) % 2 ? [0, 2, 4] : [6, 1, 3]);
export const chamberInfo = (doctorId: string, location = "") => {
  const morning = Math.floor(parseInt(doctorId.slice(-1), 16) / 2) % 2 === 1;
  return {
    name: `SolvMed Chamber, ${location.split(",")[0] || "Dhaka"}`,
    days: chamberDays(doctorId),
    time: morning ? "10:00 AM - 1:00 PM" : "5:00 PM - 9:00 PM",
    slots: morning ? ["10:00 AM", "11:00 AM", "12:00 PM"] : ["05:00 PM", "07:00 PM", "08:00 PM"],
  };
};
