const form = document.getElementById("ageForm");
const userName = document.getElementById("userName");
const daySelect = document.getElementById("day");
const monthSelect = document.getElementById("month");
const yearInput = document.getElementById("year");
const resetBtn = document.getElementById("resetBtn");
const message = document.getElementById("message");
const resultCard = document.getElementById("resultCard");

const displayName = document.getElementById("displayName");
const birthInfo = document.getElementById("birthInfo");
const yearsEl = document.getElementById("years");
const monthsEl = document.getElementById("months");
const daysEl = document.getElementById("days");
const totalDaysEl = document.getElementById("totalDays");
const weekdayEl = document.getElementById("weekday");
const nextBirthdayEl = document.getElementById("nextBirthday");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const themeBtn = document.getElementById("themeBtn");

const currentYear = new Date().getFullYear();
yearInput.max = currentYear;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function updateDayOptions() {
  const previousDay = Number(daySelect.value);
  const selectedMonth = Number(monthSelect.value) || 1;
  const selectedYear = Number(yearInput.value) || currentYear;

  const totalDays = daysInMonth(selectedYear, selectedMonth - 1);

  daySelect.innerHTML = `<option value="">Day</option>`;

  for (let day = 1; day <= totalDays; day++) {
    const option = document.createElement("option");
    option.value = day;
    option.textContent = day;
    daySelect.appendChild(option);
  }

  if (previousDay && previousDay <= totalDays) {
    daySelect.value = previousDay;
  }
}

function stripTime(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isRealDate(date, year, month, day) {
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function makeDateClamped(year, monthIndex, day) {
  const lastDay = daysInMonth(year, monthIndex);
  return new Date(year, monthIndex, Math.min(day, lastDay));
}

function addYearsClamped(date, yearsToAdd) {
  return makeDateClamped(
    date.getFullYear() + yearsToAdd,
    date.getMonth(),
    date.getDate()
  );
}

function addMonthsClamped(date, monthsToAdd) {
  const targetMonthNumber = date.getMonth() + monthsToAdd;
  const targetYear = date.getFullYear() + Math.floor(targetMonthNumber / 12);
  const targetMonth = ((targetMonthNumber % 12) + 12) % 12;

  return makeDateClamped(targetYear, targetMonth, date.getDate());
}

function daysBetweenUTC(startDate, endDate) {
  const start = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate()
  );

  const end = Date.UTC(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate()
  );

  return Math.round((end - start) / MS_PER_DAY);
}

function calculateAgeParts(birthDate, todayDate) {
  let years = todayDate.getFullYear() - birthDate.getFullYear();

  let yearMarker = addYearsClamped(birthDate, years);

  if (yearMarker > todayDate) {
    years--;
    yearMarker = addYearsClamped(birthDate, years);
  }

  let months = 0;
  let monthMarker = yearMarker;

  while (true) {
    const nextMonthMarker = addMonthsClamped(yearMarker, months + 1);

    if (nextMonthMarker <= todayDate) {
      months++;
      monthMarker = nextMonthMarker;
    } else {
      break;
    }
  }

  const days = daysBetweenUTC(monthMarker, todayDate);

  return {
    years,
    months,
    days
  };
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function birthdayInYear(birthDate, year) {
  const birthMonth = birthDate.getMonth();
  const birthDay = birthDate.getDate();

  // Special handling for February 29 birthdays
  if (birthMonth === 1 && birthDay === 29 && !isLeapYear(year)) {
    return new Date(year, 1, 28);
  }

  return new Date(year, birthMonth, birthDay);
}

function getBirthdayData(birthDate, todayDate) {
  let nextBirthday = birthdayInYear(birthDate, todayDate.getFullYear());
  let lastBirthday;

  if (nextBirthday < todayDate) {
    lastBirthday = nextBirthday;
    nextBirthday = birthdayInYear(birthDate, todayDate.getFullYear() + 1);
  } else if (nextBirthday.getTime() === todayDate.getTime()) {
    lastBirthday = birthdayInYear(birthDate, todayDate.getFullYear() - 1);
  } else {
    lastBirthday = birthdayInYear(birthDate, todayDate.getFullYear() - 1);
  }

  const daysUntil = daysBetweenUTC(todayDate, nextBirthday);
  const cycleDays = daysBetweenUTC(lastBirthday, nextBirthday) || 365;
  const passedDays = daysBetweenUTC(lastBirthday, todayDate);

  const progress =
    daysUntil === 0 ? 100 : Math.round((passedDays / cycleDays) * 100);

  return {
    nextBirthday,
    daysUntil,
    progress
  };
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatShortDate(date) {
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short"
  });
}

function getWeekday(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long"
  });
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function calculateAndRender() {
  const name = userName.value.trim();
  const day = Number(daySelect.value);
  const month = Number(monthSelect.value);
  const year = Number(yearInput.value);

  const today = stripTime(new Date());

  if (!day || !month || !year) {
    resultCard.classList.add("hidden");
    showMessage("Please select your complete date of birth.", true);
    return;
  }

  if (year < 1900 || year > today.getFullYear()) {
    resultCard.classList.add("hidden");
    showMessage("Please enter a valid birth year.", true);
    return;
  }

  const birthDate = new Date(year, month - 1, day);

  if (!isRealDate(birthDate, year, month, day)) {
    resultCard.classList.add("hidden");
    showMessage("This date does not exist. Please check your input.", true);
    return;
  }

  if (birthDate > today) {
    resultCard.classList.add("hidden");
    showMessage("Date of birth cannot be in the future.", true);
    return;
  }

  const age = calculateAgeParts(birthDate, today);
  const totalDays = daysBetweenUTC(birthDate, today);
  const birthdayData = getBirthdayData(birthDate, today);

  displayName.textContent = name
    ? `${name}'s Age Passport`
    : "Your Age Passport";

  birthInfo.textContent = `Born on ${formatDate(birthDate)} • ${getWeekday(
    birthDate
  )}`;

  yearsEl.textContent = age.years;
  monthsEl.textContent = age.months;
  daysEl.textContent = age.days;

  totalDaysEl.textContent = totalDays.toLocaleString();
  weekdayEl.textContent = getWeekday(birthDate);

  nextBirthdayEl.textContent =
    birthdayData.daysUntil === 0
      ? "Today 🎉"
      : `${birthdayData.daysUntil} days (${formatShortDate(
          birthdayData.nextBirthday
        )})`;

  progressText.textContent = `${birthdayData.progress}%`;
  progressBar.style.width = `${birthdayData.progress}%`;

  resultCard.classList.remove("hidden");
  showMessage("Age passport generated successfully.");
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  calculateAndRender();
});

resetBtn.addEventListener("click", function () {
  form.reset();
  updateDayOptions();
  resultCard.classList.add("hidden");
  showMessage("Tip: Select your day, month, and year of birth.");
});

monthSelect.addEventListener("change", updateDayOptions);
yearInput.addEventListener("input", updateDayOptions);

themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    themeBtn.textContent = "🌙 Dark";
  } else {
    themeBtn.textContent = "☀️ Light";
  }
});

updateDayOptions();