/*
 * 6AOC check-in: the one file to edit when the backend goes live.
 *
 * CHECKIN_API_URL  the Google Apps Script web-app URL (ends in /exec). While it is empty,
 *                  /6aoc/checkin shows the "Check-in opens on 1 December" holding screen
 *                  and /6aoc/live and /6aoc/dashboard show their waiting screens.
 * MOCK             keep false on the live site. Sample data is opt-in per visit instead:
 *                  add ?mock=1 to any of the three pages (a "Test mode" banner shows).
 *                  Extra test switches, only with mock=1:
 *                    &now=2026-12-02T19:00   pretend it is that time (CAT), e.g. to see "closed"
 *                    &word=1                 require today's code (the sample code is MANGO)
 *                    &fail=0.5               make half of the requests fail (live board test)
 *                  Sample team / dashboard PIN: MOCK_PIN below.
 *
 * After changing this file, bump ?v= on its <script> tag in the three 6aoc/*.html pages.
 */
var CHECKIN_API_URL = "https://script.google.com/macros/s/AKfycbytQFcSIN23sb6pBcpA0uIjDjcuwyXh1vj861qA84sADF2ScLT9z4PPF4qUQ8-omWaJug/exec";
var MOCK = false;

var CHECKIN_MOCK_PIN = "2026";
var CHECKIN_MOCK_WORD = "MANGO";
