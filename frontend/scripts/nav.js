class SiteNav extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            <div hidden id="sign-out-error" class="overlay">
                <div class="basic-form" role="alertdialog" aria-modal="true" aria-labelledby="sign-out-error-title" aria-describedby="sign-out-error-message">
                    <h2 id="sign-out-error-title">Unable to sign out</h2>
                    <p id="sign-out-error-message">Check your connection and try again.</p>
                    <button type="button" id="retry-sign-out">Retry</button>
                </div>
            </div>
            <nav class="site-nav">
                <img src="assets/assets/FTMLogoSVG.svg" class="site-nav-logo" alt="ForeTheMoney Logo">
                <button id="sign-out-button" class="sign-out-button">Sign Out</button>
            </nav>
        `;

        if (this.hasAttribute('hide-sign-out')) {
            this.querySelector('#sign-out-button').remove();
            return;
        }

        const signOutButton = this.querySelector('#sign-out-button');
        const signOutError = this.querySelector('#sign-out-error');
        const retryButton = this.querySelector('#retry-sign-out');
        let signOutPending = false;

        const signOut = async () => {
            if (signOutPending) {
                return;
            }

            signOutPending = true;
            signOutButton.disabled = true;
            retryButton.disabled = true;
            let signedOut = false;

            try {
                const response = await fetch('/auth/session/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    throw new Error(`Failed to sign out: ${response.status}`);
                }
                window.location.href = '/login';
                signedOut = true;
            } catch (error) {
                console.error(error);
                signOutError.hidden = false;
            } finally {
                if (!signedOut) {
                    signOutPending = false;
                    signOutButton.disabled = false;
                    retryButton.disabled = false;
                    retryButton.focus();
                }
            }
        };

        signOutButton.addEventListener('click', signOut);
        retryButton.addEventListener('click', signOut);
    }
}

customElements.define('site-nav', SiteNav);