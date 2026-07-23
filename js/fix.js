(function(){
  try {
    const raw = localStorage.getItem('atomy_pos_data');
    if(raw){
      const data = JSON.parse(raw);
      if(data.transactions?.length && typeof data.transactions[0]?.date === 'string'){
        console.log('Found corrupted localStorage (string dates). Clearing...');
        localStorage.removeItem('atomy_pos_data');
        localStorage.setItem('atomy_pos_old_backup', raw);
        console.log('Old data backed up to atomy_pos_old_backup. Reloading...');
        location.reload();
      }
    }
  } catch(e){}
})();