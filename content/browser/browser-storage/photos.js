// A small database in the browser
export function savePhoto(photo) {
  return new Promise((done, fail) => {
    const opening = indexedDB.open("shop", 1);
    opening.onerror = () => fail(opening.error);
    opening.onupgradeneeded = () => {
      const db = opening.result;
      db.createObjectStore("photos", { keyPath: "name" });
    };
    opening.onsuccess = () => {
      const db = opening.result;
      const work = db.transaction("photos", "readwrite");
      work.objectStore("photos").put(photo);
      work.oncomplete = () => done();
      work.onabort = () => fail(work.error);
    };
  });
}
