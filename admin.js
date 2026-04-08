// وظيفة لرفع الصور إلى Supabase Storage
async function uploadToSupabase(file, bucket) {
    const fileName = `${Date.now()}_${file.name.replace(/\s/g, '_')}`;
    const { data, error } = await window.supabaseClient.storage
        .from(bucket)
        .upload(fileName, file);

    if (error) throw error;
    
    const { data: urlData } = window.supabaseClient.storage.from(bucket).getPublicUrl(fileName);
    return urlData.publicUrl;
}

// --- إضافة سلايدر جديد ---
document.getElementById('slider-form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const file = document.getElementById('slide-file').files[0];
    const text = document.getElementById('slide-text').value;

    try {
        btn.innerText = "جاري الرفع... ⏳"; btn.disabled = true;
        const url = await uploadToSupabase(file, 'property-images');
        
        const { error } = await window.supabaseClient.from('slider').insert([{ image_url: url, text: text }]);
        if (error) throw error;

        alert("تمت إضافة الإعلان بنجاح! ✅");
        e.target.reset();
        fetchSliders();
    } catch (err) { alert("خطأ: " + err.message); }
    finally { btn.innerText = "إضافة للإعلانات"; btn.disabled = false; }
};

// --- إضافة منتج جديد ---
document.getElementById('property-form').onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    const files = document.getElementById('prop-files').files;

    try {
        btn.innerText = "جاري النشر... ⏳"; btn.disabled = true;

        const imgUrls = [];
        for (let f of files) {
            const url = await uploadToSupabase(f, 'property-images');
            imgUrls.push(url);
        }

        const { error } = await window.supabaseClient.from('products').insert([{
            name: document.getElementById('name').value,
            price: parseFloat(document.getElementById('price').value),
            category: document.getElementById('category').value,
            description: document.getElementById('desc').value,
            images: imgUrls
        }]);

        if (error) throw error;
        alert("تم نشر المنتج بنجاح! ✅");
        e.target.reset();
        fetchProperties();
    } catch (err) { alert("خطأ: " + err.message); }
    finally { btn.innerText = "نشر في الموقع"; btn.disabled = false; }
};

// --- جلب البيانات لعرضها في الإدارة ---
async function fetchSliders() {
    const { data } = await window.supabaseClient.from('slider').select('*').order('id', { ascending: false });
    const list = document.getElementById('admin-slider-list');
    if (data) {
        list.innerHTML = data.map(s => `
            <div class="item-list">
                <img src="${s.image_url}" style="width:50px; height:30px; object-fit:cover; border-radius:5px;">
                <span>${s.text}</span>
                <button onclick="deleteSlide('${s.id}')" class="del-btn">حذف</button>
            </div>
        `).join('');
    }
}

async function fetchProperties() {
    const { data } = await window.supabaseClient.from('products').select('*').order('id', { ascending: false });
    const list = document.getElementById('admin-property-list');
    if (data) {
        list.innerHTML = data.map(p => `
            <div class="item-list">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${p.images[0]}" style="width:40px; height:40px; object-fit:cover; border-radius:5px;">
                    <strong>${p.name}</strong>
                </div>
                <button onclick="deleteProp('${p.id}')" class="del-btn">حذف</button>
            </div>
        `).join('');
    }
}

// --- وظائف الحذف ---
window.deleteSlide = async (id) => {
    if(confirm("تحب تحذف هذا الإعلان؟")) {
        await window.supabaseClient.from('slider').delete().eq('id', id);
        fetchSliders();
    }
};

window.deleteProp = async (id) => {
    if(confirm("تحب تحذف هذا المنتج؟")) {
        await window.supabaseClient.from('products').delete().eq('id', id);
        fetchProperties();
    }
};

// تشغيل جلب البيانات عند فتح الصفحة
document.addEventListener('DOMContentLoaded', () => {
    fetchSliders();
    fetchProperties();
});