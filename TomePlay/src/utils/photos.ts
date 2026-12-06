
import { Directory, File, Paths } from "expo-file-system";

export const keepPhoto = async (uri: string) => {
  const directory = new Directory(Paths.document, "profile");

  directory.create({
    idempotent: true,
    intermediates: true,
  });

  const source = new File(uri);
  const destination = new File(
    directory,
    `avatar-${Date.now()}.jpg`
  );

  source.copy(destination);

  return destination.uri;
};
