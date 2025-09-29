const myKey = "AIzaSyDtGZr7pwxAyQFtvqUPekQaUs6dtOYq28Y"
    const url = `https://generativelanguage.googleapis.com/v11eta/models/gemini-2.5-pro:generateContent?key=${myKey}`;

const getGeminiResponse =async () => {
    const prompts = document.getElementById("prompts");  
    try {
        const response =await fetch(url,{
            method:"POST",
            headers: {"content-Type":"application/json"},
            body:JSON.stringify({
            contents:[{parts: [{ text: prompts.value}]}]
            })
        });

        const data = await response .json();
        console.log(data);
        document.getElementById("response").textContent = 
        data.candidates?.[0]?.parts?.[0]?.text||"No output received";
        
    } catch (err) {
        console.log(err);
        
        
    }
}   