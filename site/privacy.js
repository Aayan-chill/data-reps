const box = document.getElementById('count'), said = document.getElementById('said');
const read = () => { try { return localStorage.getItem('il.nocount') === 'true'; } catch { return false; } };
box.checked = !read();
box.onchange = () => { try { box.checked ? localStorage.removeItem('il.nocount') : localStorage.setItem('il.nocount', 'true'); said.textContent = box.checked ? 'Your visits are counted again.' : 'Your visits are no longer counted in this browser.'; } catch { said.textContent = 'This browser blocks saving, so the choice could not be kept.'; } };
