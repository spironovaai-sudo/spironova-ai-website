const inquiryTopics = new Map(Object.entries(
    JSON.parse(document.getElementById('inquiryTopics').textContent)
));
const topic = inquiryTopics.get(new URLSearchParams(window.location.search).get('interest'));

if (topic) {
    const topicLabel = document.getElementById('inquiryTopic');
    topicLabel.textContent = topic;
    topicLabel.hidden = false;
    const email = document.getElementById('inquiryEmail');
    const emailUrl = new URL(email.href);
    emailUrl.search = `subject=${encodeURIComponent(`Spironova AI inquiry - ${topic}`)}`;
    email.href = emailUrl.href;
}
