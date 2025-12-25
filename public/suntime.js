// Assuming you have the Sun's position `Lsun`
function getSunriseAndSunset(jd, tzone) {
    // Use Lsun to calculate sunrise and sunset times (simplified calculation)
    const sunrise = jd + (6 / 24); // Rough estimate of 6 hours from Solar Noon
    const sunset = jd + (18 / 24); // Rough estimate of 18 hours from Solar Noon

    const sunriseTime = convertToTime(sunrise, tzone);
    const sunsetTime = convertToTime(sunset, tzone);

    return { sunrise: sunriseTime, sunset: sunsetTime };
}

// Helper function to convert Julian Date to Time with AM/PM
function convertToTime(jd, tzone) {
    const date = calData(jd + (tzone / 24)); // Convert Julian Date to standard date
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? "PM" : "AM";

    const formattedTime = `${hours % 12 || 12}:${minutes < 10 ? "0" + minutes : minutes} ${period}`;
    return formattedTime;
}
