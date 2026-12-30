let signOutPending = false;

class SiteNav extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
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
                }
            } catch (error) {
                console.error(error);
                // TODO: add user facing error message here
            } finally {
                signOutPending = false;
                document.querySelector('#sign-out-button').disabled = false;
            }
        });
    }
}

customElements.define('site-nav', SiteNav);