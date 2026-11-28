import { app } from './app.js';

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => console.log(`Server is listening on port ${port}`));