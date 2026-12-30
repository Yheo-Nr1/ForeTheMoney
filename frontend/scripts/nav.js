let signOutPending = false;

class SiteNav extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        // TODO: Finish this setup for no silet errors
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

        document.querySelector('#sign-out-button').addEventListener('click', async (event) => {
            if (signOutPending) {
                return;
            }

            signOutPending = true;
            document.querySelector('#sign-out-button').disabled = true;
            document.querySelector('#sign-out-error').hidden = true;

            try {
                const response = await fetch('/auth/session/logout', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    window.location.href = '/login';
                    return;
                } else {
                    console.error(`Failed to sign out: ${response.status}`);
                    document.querySelector('#sign-out-error').hidden = false;
                }
            } catch (error) {
                console.error(error);
                document.querySelector('#sign-out-error').hidden = false;
            } finally {
                signOutPending = false;
                document.querySelector('#sign-out-button').disabled = false;
                if (response && response.ok) {
                    document.querySelector('#sign-out-error').hidden = true;
                }
            }
        });
    }
}

customElements.define('site-nav', SiteNav);