const image = document.getElementById('coming-soon');
const errorMessage = document.getElementById('image-error');

function showImageError() {
  image.hidden = true;
  errorMessage.hidden = false;
}

image.addEventListener('error', showImageError);
if (image.complete && image.naturalWidth === 0) showImageError();
