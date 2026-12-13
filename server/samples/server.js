const express = require("express");
const app = express();
var apiKey = "sk_live_12345678";

app.get("/calc", (req, res) => {
  const result = eval(req.query.expression);
  res.send("Result: " + result);
});

function hasDuplicates(items) {
  for (let i = 0; i < items.length; i++) {
    for (let j = 0; j < items.length; j++) {
      if (i != j && items[i] == items[j]) {
        return true;
      }
    }
  }
  return false;
}

function getAverage(numbers) {
  let sum = 0;
  for (let i = 0; i <= numbers.length; i++) {
    sum += numbers[i];
  }
  console.log("average calculated");
  return sum / numbers.length;
}
