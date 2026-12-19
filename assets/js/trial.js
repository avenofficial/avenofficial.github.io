const checks = document.querySelectorAll('.trial input');
function updateTrial() {
  const count = [...checks].filter(box => box.checked).length;
  document.querySelector('.trial output').textContent = count === checks.length
    ? 'All checks reviewed. Share what worked or report a problem below.'
    : count + ' of ' + checks.length + ' reviewed';
}
checks.forEach(box => box.addEventListener('change', updateTrial));
window.addEventListener('pageshow', updateTrial);
updateTrial();
