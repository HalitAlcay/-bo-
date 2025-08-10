document.addEventListener('DOMContentLoaded', function() {

    const authTabs = document.querySelectorAll('.auth-tab');
    const authContents = document.querySelectorAll('.auth-content');
    
    if (authTabs.length > 0) {
        authTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabId = this.dataset.tab;

                authTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');

                authContents.forEach(content => {
                    content.classList.remove('active');
                    if (content.id === tabId) {
                        content.classList.add('active');
                    }
                });
            });
        });
    }

    const quantityButtons = document.querySelectorAll('.detay2-btn');
    if (quantityButtons.length > 0) {
        quantityButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const input = this.parentElement.querySelector('input');
                let value = parseInt(input.value);
                
                if (this.classList.contains('plus')) {
                    value++;
                } else if (this.classList.contains('minus') && value > 1) {
                    value--;
                }
                
                input.value = value;
                updateCartTotals();
            });
        });
    }

    const removeButtons = document.querySelectorAll('.remove-btn');
    if (removeButtons.length > 0) {
        removeButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const cartItem = this.closest('.cart-item');
                cartItem.remove();
                updateCartTotals();
            });
        });
    }

    function updateCartTotals() {
        const cartItems = document.querySelectorAll('.cart-item');
        if (cartItems.length === 0) return;
        
        let subtotal = 0;
        const shipping = 19.99;
        
        cartItems.forEach(item => {
            const price = parseFloat(item.querySelector('.item-price p').innerText.replace('TL', ''));
            const quantity = parseInt(item.querySelector('.detay2 input').value);
            subtotal += price * quantity;
        });
        
        const total = subtotal + shipping;

        const summaryRows = document.querySelectorAll('.summary-row');
        if (summaryRows.length > 0) {
            summaryRows[0].querySelectorAll('span')[1].innerText = subtotal.toFixed(2) + ' TL';
            summaryRows[2].querySelectorAll('span')[1].innerText = total.toFixed(2) + ' TL';
        }
    }

    const paymentMethods = document.querySelectorAll('.payment-method');
    const creditCardForm = document.querySelector('.credit-card-form');
    const bankTransferForm = document.querySelector('.bank-transfer-form');

    if (paymentMethods.length > 0) {
        paymentMethods.forEach(method => {
            method.addEventListener('click', function() {
                paymentMethods.forEach(m => m.classList.remove('active'));
                this.classList.add('active');
                this.querySelector('input[type="radio"]').checked = true;

                const selectedMethod = this.dataset.method;
                if (selectedMethod === 'credit-card') {
                    creditCardForm.style.display = 'block';
                    bankTransferForm.style.display = 'none';
                } else {
                    creditCardForm.style.display = 'none';
                    bankTransferForm.style.display = 'block';
                }
            });
        });
    }

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const cartItems = document.querySelectorAll('.kart2');
            if (cartItems.length === 0) {
                showToast('Sepetiniz boş!');
                return;
            }

            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser) {
                showToast('Lütfen önce giriş yapın!');
                setTimeout(() => {
                    window.location.href = 'girişvekayıt.html';
                }, 1500);
                return;
            }

            const cartData = {
                items: Array.from(cartItems).map(item => ({
                    name: item.querySelector('h3').textContent,
                    price: parseFloat(item.querySelector('.item-price p').textContent),
                    quantity: parseInt(item.querySelector('.detay2 input').value),
                    image: item.querySelector('img').src
                })),
                total: parseFloat(document.querySelector('.summary-row.total span:last-child').textContent),
                date: new Date().toISOString()
            };
            
            localStorage.setItem('cartData', JSON.stringify(cartData));

            this.disabled = true;
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Yönlendiriliyor...';

            setTimeout(() => {
                window.location.href = 'ödeme.html';
            }, 1500);
        });
    }

    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    if (addToCartButtons.length > 0) {
        addToCartButtons.forEach(button => {
            button.addEventListener('click', function() {
                const productCard = this.closest('.product-card');
                const productName = productCard.querySelector('h3').textContent;
                const productPrice = parseFloat(productCard.querySelector('.price').textContent.replace(' TL', ''));
                const productImage = productCard.querySelector('img').src;

                // Sepeti localStorage'dan al veya yeni oluştur
                let cart = JSON.parse(localStorage.getItem('cart')) || [];
                
                // Ürün sepette var mı kontrol et
                const existingProduct = cart.find(item => item.name === productName);
                
                if (existingProduct) {
                    existingProduct.quantity += 1;
                } else {
                    cart.push({
                        name: productName,
                        price: productPrice,
                        quantity: 1,
                        image: productImage
                    });
                }
                
                // Sepeti localStorage'a kaydet
                localStorage.setItem('cart', JSON.stringify(cart));
                
                // Kullanıcıya bildirim göster
                showToast(`${productName} sepete eklendi!`);
                
                // Sepet ikonunu animasyonlu göster
                const cartIcon = document.querySelector('.fa-shopping-cart');
                if (cartIcon) {
                    cartIcon.classList.add('animate');
                    setTimeout(() => {
                        cartIcon.classList.remove('animate');
                    }, 1000);
                }
            });
        });
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerText = message;
        document.body.appendChild(toast);

        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.backgroundColor = type === 'error' ? '#ff6b6b' : '#4caf50';
        toast.style.color = '#fff';
        toast.style.padding = '12px 20px';
        toast.style.borderRadius = '4px';
        toast.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
        toast.style.zIndex = '1000';
        toast.style.minWidth = '200px';
        toast.style.textAlign = 'center';
        toast.style.transition = 'opacity 0.3s, transform 0.3s';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';

        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        }, 10);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    const profileMenuItems = document.querySelectorAll('.profilmenü li');
    const contentSections = document.querySelectorAll('.content-section');
    
    if (profileMenuItems.length > 0) {
        profileMenuItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();

                profileMenuItems.forEach(i => i.classList.remove('Anasayfa'));
                this.classList.add('Anasayfa');
                

                contentSections.forEach(section => {
                    section.classList.remove('Anasayfa');
                });
                document.getElementById('profil').classList.add('Anasayfa');
            });
        });
    }

    const searchInput = document.querySelector('.aramamotoru input');
    const searchButton = document.querySelector('.aramamotoru button');
    
    if (searchButton) {
        searchButton.addEventListener('click', function() {
            performSearch();
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    function performSearch() {
        const searchQuery = searchInput.value.trim();
        if (searchQuery !== '') {

            window.location.href = `products.html?search=${encodeURIComponent(searchQuery)}`;
        }
    }

    const swiper = new Swiper('.swiper', {
        loop: true,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        effect: 'fade',
        fadeEffect: {
            crossFade: true
        },
        
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
    });

    document.querySelectorAll('.product-overlay .button').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('h3').textContent;
            const productPrice = productCard.querySelector('.price').textContent;
            const productImage = productCard.querySelector('img').src;
            
            const modal = document.createElement('div');
            modal.className = 'quick-view-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <span class="close-modal">&times;</span>
                    <div class="modal-body">
                        <img src="${productImage}" alt="${productName}">
                        <div class="product-details">
                            <h2>${productName}</h2>
                            <p class="price">${productPrice}</p>
                            <p class="description">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
                            <div class="quantity">
                                <button class="quantity-btn minus">-</button>
                                <input type="number" value="1" min="1" max="10">
                                <button class="quantity-btn plus">+</button>
                            </div>
                            <button class="button add-to-cart">Sepete Ekle</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            modal.querySelector('.close-modal').addEventListener('click', () => {
                modal.remove();
            });
            
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                }
            });
            
            const quantityInput = modal.querySelector('input[type="number"]');
            modal.querySelector('.minus').addEventListener('click', () => {
                if (quantityInput.value > 1) {
                    quantityInput.value = parseInt(quantityInput.value) - 1;
                }
            });
            
            modal.querySelector('.plus').addEventListener('click', () => {
                if (quantityInput.value < 10) {
                    quantityInput.value = parseInt(quantityInput.value) + 1;
                }
            });
        });
    });

    document.querySelector('.newsletter-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input[type="email"]').value;
        if (email) {
            alert('Bültenimize başarıyla abone oldunuz!');
            this.reset();
        }
    });

    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const cart = document.querySelector('.fa-shopping-cart');
            cart.classList.add('animate');
            setTimeout(() => {
                cart.classList.remove('animate');
            }, 1000);
        });
    });

    const togglePasswordButtons = document.querySelectorAll('.toggle-password');
    togglePasswordButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });

    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');

    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            const passwordConfirm = document.getElementById('register-password-confirm').value;
            const termsCheckbox = this.querySelector('input[type="checkbox"]');

            if (name.length < 3) {
                showToast('Ad Soyad en az 3 karakter olmalıdır!');
                return;
            }

            if (!isValidEmail(email)) {
                showToast('Geçerli bir email adresi giriniz!');
                return;
            }

            if (password.length < 6) {
                showToast('Şifre en az 6 karakter olmalıdır!');
                return;
            }

            if (password !== passwordConfirm) {
                showToast('Şifreler eşleşmiyor!');
                return;
            }

            if (!termsCheckbox.checked) {
                showToast('Kullanım koşullarını kabul etmelisiniz!');
                return;
            }

            const userData = {
                name: name,
                email: email,
                password: password,
                createdAt: new Date().toISOString()
            };

            let users = JSON.parse(localStorage.getItem('users')) || [];
            
            if (users.some(user => user.email === email)) {
                showToast('Bu email adresi zaten kayıtlı!');
                return;
            }

            users.push(userData);
            localStorage.setItem('users', JSON.stringify(users));

            localStorage.setItem('currentUser', JSON.stringify(userData));
            showToast('Kayıt başarılı! Giriş yapılıyor...');
            
            setTimeout(() => {
                window.location.href = 'ürünler.html';
            }, 1500);
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            const rememberMe = document.getElementById('remember').checked;

            if (!isValidEmail(email)) {
                showToast('Geçerli bir email adresi giriniz!');
                return;
            }

            if (password.length < 6) {
                showToast('Şifre en az 6 karakter olmalıdır!');
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                if (rememberMe) {
                    localStorage.setItem('rememberedUser', email);
                } else {
                    localStorage.removeItem('rememberedUser');
                }

                showToast('Giriş başarılı! Ürünler sayfasına yönlendiriliyorsunuz...');
                
                const submitButton = this.querySelector('button[type="submit"]');
                const originalText = submitButton.innerHTML;
                submitButton.disabled = true;
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Yönlendiriliyor...';
                
                setTimeout(() => {
                    window.location.href = 'ürünler.html';
                }, 1500);
            } else {
                showToast('Email veya şifre hatalı!');
            }
        });
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        document.getElementById('login-email').value = rememberedUser;
        document.getElementById('remember').checked = true;
    }

    function checkUserLogin() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const loginLink = document.querySelector('nav a[href="girişvekayıt.html"]');
        
        if (currentUser && loginLink) {
            loginLink.innerHTML = `<i class="fas fa-user"></i> ${currentUser.name}`;
            loginLink.href = 'profil.html';
        }
    }

    checkUserLogin();

    // Ödeme sayfası işlemleri
    const completePaymentButton = document.getElementById('complete-payment');
    if (completePaymentButton) {
        completePaymentButton.addEventListener('click', function() {
            const selectedMethod = document.querySelector('input[name="payment-method"]:checked').value;
            
            if (selectedMethod === 'credit-card') {
                const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
                const cardName = document.getElementById('card-name').value;
                const expiryDate = document.getElementById('expiry-date').value;
                const cvv = document.getElementById('cvv').value;

                if (!cardNumber || !cardName || !expiryDate || !cvv) {
                    showToast('Lütfen tüm kart bilgilerini doldurun.', 'error');
                    return;
                }

                if (cardNumber.length !== 16) {
                    showToast('Geçerli bir kart numarası girin.', 'error');
                    return;
                }

                if (cvv.length !== 3) {
                    showToast('Geçerli bir CVV girin.', 'error');
                    return;
                }
            }

            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> İşleniyor...';

            setTimeout(() => {
                showToast('Ödeme başarıyla tamamlandı! Siparişiniz alındı.', 'success');
                
                localStorage.removeItem('cart');
                
                setTimeout(() => {
                    window.location.href = 'sipariştamamlandı.html';
                }, 1500);
            }, 2000);
        });
    }

    // Kredi kartı numarası formatı
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            let formattedValue = '';
            for (let i = 0; i < value.length; i++) {
                if (i > 0 && i % 4 === 0) {
                    formattedValue += ' ';
                }
                formattedValue += value[i];
            }
            e.target.value = formattedValue;
        });
    }

    // Son kullanma tarihi formatı
    const expiryDateInput = document.getElementById('expiry-date');
    if (expiryDateInput) {
        expiryDateInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2);
            }
            e.target.value = value;
        });
    }

    // CVV sadece rakam
    const cvvInput = document.getElementById('cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }

    // Sepet özetini yükle
    function loadCartSummary() {
        const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
        const summaryItems = document.querySelector('.summary-items');
        const subtotalElement = document.querySelector('.subtotal');
        const totalElement = document.querySelector('.total-amount');
        const shippingCost = 19.99;

        if (summaryItems && cartItems.length > 0) {
            let subtotal = 0;
            summaryItems.innerHTML = '';

            cartItems.forEach(item => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;

                const itemElement = document.createElement('div');
                itemElement.className = 'summary-item';
                itemElement.innerHTML = `
                    <span>${item.name} x${item.quantity}</span>
                    <span>${itemTotal.toFixed(2)} TL</span>
                `;
                summaryItems.appendChild(itemElement);
            });

            if (subtotalElement) {
                subtotalElement.textContent = `${subtotal.toFixed(2)} TL`;
            }
            if (totalElement) {
                totalElement.textContent = `${(subtotal + shippingCost).toFixed(2)} TL`;
            }
        }
    }

    // Sayfa yüklendiğinde sepet özetini göster
    loadCartSummary();

    // Sepet sayfasında ürünleri göster
    function displayCartItems() {
        const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
        const cartContainer = document.querySelector('.kart1');
        
        if (cartContainer && cartItems.length > 0) {
            let cartHTML = '';
            let total = 0;
            
            cartItems.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;
                
                cartHTML += `
                    <div class="kart2">
                        <img src="${item.image}" alt="${item.name}" class="resim">
                        <div class="detay">
                            <h3>${item.name}</h3>
                            <p class="price">${item.price.toFixed(2)} TL</p>
                        </div>
                        <div class="detay2">
                            <button class="detay2-btn minus">-</button>
                            <input type="number" value="${item.quantity}" min="1" max="10">
                            <button class="detay2-btn plus">+</button>
                        </div>
                        <div class="item-price">
                            <p>${itemTotal.toFixed(2)} TL</p>
                        </div>
                        <div class="item-remove">
                            <button class="remove-btn"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                `;
            });
            
            cartContainer.innerHTML = cartHTML;
            
            // Toplam tutarı güncelle
            const summaryTotal = document.querySelector('.summary-row.total span:last-child');
            if (summaryTotal) {
                summaryTotal.textContent = `${total.toFixed(2)} TL`;
            }
            
            // Miktar butonları için event listener'ları ekle
            addQuantityEventListeners();
        }
    }

    // Miktar butonları için event listener'ları
    function addQuantityEventListeners() {
        const quantityButtons = document.querySelectorAll('.detay2-btn');
        quantityButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const input = this.parentElement.querySelector('input');
                let value = parseInt(input.value);
                
                if (this.classList.contains('plus') && value < 10) {
                    value++;
                } else if (this.classList.contains('minus') && value > 1) {
                    value--;
                }
                
                input.value = value;
                updateCartItem(this.closest('.kart2'));
            });
        });
        
        // Silme butonları için event listener'ları
        const removeButtons = document.querySelectorAll('.remove-btn');
        removeButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const cartItem = this.closest('.kart2');
                const productName = cartItem.querySelector('h3').textContent;
                
                // Ürünü sepetten kaldır
                let cart = JSON.parse(localStorage.getItem('cart')) || [];
                cart = cart.filter(item => item.name !== productName);
                localStorage.setItem('cart', JSON.stringify(cart));
                
                // Ürünü DOM'dan kaldır
                cartItem.remove();
                
                // Toplam tutarı güncelle
                updateCartTotals();
                
                showToast(`${productName} sepetten kaldırıldı!`);
            });
        });
    }

    // Sepet öğesini güncelle
    function updateCartItem(cartItem) {
        const productName = cartItem.querySelector('h3').textContent;
        const quantity = parseInt(cartItem.querySelector('input').value);
        const price = parseFloat(cartItem.querySelector('.price').textContent);
        
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const item = cart.find(item => item.name === productName);
        
        if (item) {
            item.quantity = quantity;
            localStorage.setItem('cart', JSON.stringify(cart));
            
            // Toplam tutarı güncelle
            const itemTotal = price * quantity;
            cartItem.querySelector('.item-price p').textContent = `${itemTotal.toFixed(2)} TL`;
            
            updateCartTotals();
        }
    }

    // Toplam tutarı güncelle
    function updateCartTotals() {
        const cartItems = document.querySelectorAll('.kart2');
        let subtotal = 0;
        const shipping = 19.99;
        
        cartItems.forEach(item => {
            const price = parseFloat(item.querySelector('.price').textContent);
            const quantity = parseInt(item.querySelector('input').value);
            subtotal += price * quantity;
        });
        
        const total = subtotal + shipping;
        
        const summaryRows = document.querySelectorAll('.summary-row');
        if (summaryRows.length > 0) {
            summaryRows[0].querySelector('span:last-child').textContent = `${subtotal.toFixed(2)} TL`;
            summaryRows[1].querySelector('span:last-child').textContent = `${shipping.toFixed(2)} TL`;
            summaryRows[2].querySelector('span:last-child').textContent = `${total.toFixed(2)} TL`;
        }
    }

    // Sayfa yüklendiğinde sepeti göster
    if (window.location.pathname.includes('Sepet.html')) {
        displayCartItems();
    }
});