function increase(button) {
  const span = button.previousElementSibling;
  let value = parseInt(span.textContent);
  span.textContent = value + 1;
}

function decrease(button) {
  const span = button.nextElementSibling;
  let value = parseInt(span.textContent);
  if (value > 0) {
    span.textContent = value - 1;
  }
}