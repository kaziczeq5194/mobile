import * as Notifications from 'expo-notifications';

export async function scheduleVaccinationReminder(
  petName: string,
  vaccineName: string,
  dueDate: string
): Promise<void> {
  if (!dueDate) {
    return;
  }

  const date = new Date(`${dueDate}T09:00:00`);
  if (Number.isNaN(date.getTime())) {
    return;
  }

  const settings = await Notifications.getPermissionsAsync();
  if (!settings.granted) {
    const request = await Notifications.requestPermissionsAsync();
    if (!request.granted) {
      return;
    }
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Vaccination reminder',
      body: `${petName} is due for ${vaccineName} on ${dueDate}.`,
    },
    trigger: date,
  });
}
