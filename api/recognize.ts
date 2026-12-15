import { handleRecognition } from '../server/cloudRecognition.ts';
export default {
  fetch(request: Request) {
    return handleRecognition(request, process.env, fetch);
  },
};
