document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('contact-form')?.addEventListener('submit', function(event){
  event.preventDefault();
  const email = window.SITE_CONFIG?.contactEmail?.trim();
  const status = document.getElementById('form-status');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = "Le contact n'est pas encore activé. L'adresse professionnelle doit être configurée avant le lancement.";
    return;
  }
  const name = document.getElementById('nom').value.trim();
  const occasion = document.getElementById('occasion').value;
  const message = document.getElementById('message').value.trim();
  if (!name || !occasion || !message) return;
  const subject = encodeURIComponent('Demande de chanson personnalisée — ' + occasion);
  const body = encodeURIComponent('Prénom : '+name+'\nOccasion : '+occasion+'\n\nProjet :\n'+message+'\n\nMerci de me communiquer les modalités et un devis.');
  window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  status.textContent = "Votre messagerie va s'ouvrir pour envoyer la demande. Aucun message n'est envoyé automatiquement.";
});
