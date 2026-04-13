export const generatePassword = () => {
    const length = 10;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*";
    let password = "";
    password += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)]; 
    password += "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)]; 
    password += "0123456789"[Math.floor(Math.random() * 10)]; 
    password += "@#$%&*"[Math.floor(Math.random() * 6)]; 

    for (let i = password.length; i < length; i++) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }

    return password.split('').sort(() => Math.random() - 0.5).join('');
};