export const chamberDays = (doctorId: string) => (parseInt(doctorId.slice(-1), 16) % 2 ? [0, 2, 4] : [6, 1, 3]);
